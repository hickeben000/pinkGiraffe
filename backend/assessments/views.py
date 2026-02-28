from datetime import date

from django.db.models import Q
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from babies.models import Baby
from .models import BabyAnswer, BabyAssessment, Question
from .serializers import (
    BabyAnswerSerializer,
    BabyAssessmentSerializer,
    QuestionSerializer,
    SubmitAnswersSerializer,
)


def _months_between(d1: date, d2: date) -> int:
    """Whole months between two dates (d2 >= d1)."""
    months = (d2.year - d1.year) * 12 + (d2.month - d1.month)
    if d2.day < d1.day:
        months -= 1
    return max(months, 0)


def _get_stages() -> list[int]:
    """All distinct non-null age_min_months values used as stages, sorted."""
    return list(
        Question.objects.filter(active=True, age_min_months__isnull=False)
        .order_by('age_min_months')
        .values_list('age_min_months', flat=True)
        .distinct()
    )


def _stage_yes_ratio(baby: Baby, stage_months: int) -> float:
    """Fraction of questions at a given stage answered yes for this baby."""
    stage_questions = Question.objects.filter(
        active=True, age_min_months=stage_months
    )
    total = stage_questions.count()
    if total == 0:
        return 0.0

    yes_count = BabyAnswer.objects.filter(
        baby=baby, question__in=stage_questions, value=True
    ).count()
    return yes_count / total


def compute_completed_stage_months_for_baby(
    baby: Baby, threshold: float = 0.85
) -> int:
    """
    Completed stage algorithm:

    - Treat each distinct age_min_months value as a stage.
    - For each stage, compute yes_ratio = YES answers / total questions.
    - The completed stage is the highest stage where yes_ratio >= threshold.
    - Questions without age_min_months do not affect stage.
    - If no stage meets the threshold, completed stage is 0.
    """
    completed_stage = 0
    for stage in _get_stages():
        ratio = _stage_yes_ratio(baby, stage)
        if ratio >= threshold:
            completed_stage = stage
        else:
            # Later stages can't be completed if this one isn't.
            break
    return completed_stage


def determine_current_stage_for_baby(
    baby: Baby, threshold: float = 0.85
) -> int | None:
    """
    Determine which stage of questions to ask next:

    - Iterate stages in order.
    - Return the first stage where yes_ratio < threshold.
    - If all stages meet the threshold, return None (all stages completed).
    """
    for stage in _get_stages():
        ratio = _stage_yes_ratio(baby, stage)
        if ratio < threshold:
            return stage
    return None


def _get_previous_not_yet_by_stage(
    baby: Baby, current_stage: int | None, threshold: float = 0.85
) -> list[dict]:
    """
    For each completed stage (before current), return questions from that stage
    that the baby answered Not yet / Not sure (value=False).
    """
    stages = _get_stages()
    if current_stage is None:
        completed_stages = [
            s for s in stages
            if _stage_yes_ratio(baby, s) >= threshold
        ]
    else:
        completed_stages = [
            s for s in stages
            if s < current_stage and _stage_yes_ratio(baby, s) >= threshold
        ]

    result = []
    for stage in completed_stages:
        stage_questions = Question.objects.filter(
            active=True, age_min_months=stage
        )
        not_yet_ids = BabyAnswer.objects.filter(
            baby=baby, value=False, question__in=stage_questions
        ).values_list('question_id', flat=True)
        not_yet_questions = list(
            stage_questions.filter(id__in=not_yet_ids).order_by('order', 'text')
        )
        if not_yet_questions:
            result.append({
                'stage_months': stage,
                'stage_label': f'{stage} months',
                'questions': QuestionSerializer(not_yet_questions, many=True).data,
            })
    return result


class QuestionList(generics.ListAPIView):
    serializer_class = QuestionSerializer

    def get_queryset(self):
        qs = Question.objects.filter(active=True)
        baby_id = self.request.query_params.get('baby')
        if not baby_id:
            return qs

        try:
            baby = Baby.objects.get(id=baby_id)
        except Baby.DoesNotExist:
            return Question.objects.none()

        # Determine the current stage to ask questions for, based on this baby's
        # existing answers and the 85% yes threshold.
        current_stage = determine_current_stage_for_baby(baby)

        # Only return milestone questions for the current stage (no doctor questions).
        if current_stage is None:
            # All stages completed – no more questions.
            return Question.objects.none()

        return qs.filter(age_min_months=current_stage)


class Questionnaire(APIView):
    """
    GET ?baby=<uuid>: returns current stage questions plus previous stages'
    questions that were answered Not yet / Not sure, grouped by stage.
    """

    def get(self, request):
        baby_id = request.query_params.get('baby')
        if not baby_id:
            return Response(
                {'detail': 'baby query parameter required'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            baby = Baby.objects.get(id=baby_id)
        except Baby.DoesNotExist:
            return Response(
                {'detail': 'Baby not found'},
                status=status.HTTP_404_NOT_FOUND,
            )

        current_stage = determine_current_stage_for_baby(baby)
        qs = Question.objects.filter(active=True)

        if current_stage is None:
            current_questions = []
            current_stage_months = None
            current_stage_label = None
        else:
            current_questions = QuestionSerializer(
                qs.filter(age_min_months=current_stage).order_by('order', 'text'),
                many=True,
            ).data
            current_stage_months = current_stage
            current_stage_label = f'{current_stage} months'

        previous_not_yet_by_stage = _get_previous_not_yet_by_stage(
            baby, current_stage
        )

        return Response({
            'current_stage_months': current_stage_months,
            'current_stage_label': current_stage_label,
            'current_questions': current_questions,
            'previous_not_yet_by_stage': previous_not_yet_by_stage,
        })


class BabyAnswerList(generics.ListAPIView):
    serializer_class = BabyAnswerSerializer

    def get_queryset(self):
        baby_id = self.request.query_params.get('baby')
        if not baby_id:
            return BabyAnswer.objects.none()
        return BabyAnswer.objects.filter(baby_id=baby_id).select_related('question').order_by('-updated_at')


class BabyAssessmentDetail(generics.RetrieveAPIView):
    serializer_class = BabyAssessmentSerializer
    lookup_field = 'baby_id'
    lookup_url_kwarg = 'baby_id'

    def get_object(self):
        baby_id = self.kwargs.get('baby_id')
        baby = Baby.objects.get(id=baby_id)
        assessment, _ = BabyAssessment.objects.get_or_create(baby=baby)
        return assessment


@method_decorator(csrf_exempt, name="dispatch")
class SubmitAnswers(APIView):
    """
    Overwrites existing answers for the same (baby, question).
    Returns the computed overall stage for the baby.
    """

    def post(self, request):
        serializer = SubmitAnswersSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        baby_id = serializer.validated_data['baby']
        answers = serializer.validated_data['answers']
        baby = Baby.objects.get(id=baby_id)

        for item in answers:
            BabyAnswer.objects.update_or_create(
                baby=baby,
                question_id=item['question'],
                defaults={'value': item['value']},
            )

        stage_months = compute_completed_stage_months_for_baby(baby)
        stage_label = f"{stage_months} months"
        assessment, _ = BabyAssessment.objects.update_or_create(
            baby=baby,
            defaults={'stage_months': stage_months, 'stage_label': stage_label},
        )
        return Response(BabyAssessmentSerializer(assessment).data, status=status.HTTP_200_OK)
