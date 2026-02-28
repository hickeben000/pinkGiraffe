from datetime import date

from django.db.models import Q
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


def compute_stage_months_for_baby(baby: Baby) -> int:
    """
    Simple stage algorithm (initial version):
    stage_months = max(age_min_months) among questions answered YES for this baby.

    - If a question has no age_min_months, it doesn't affect stage.
    - If no YES answers with age_min_months, stage is 0.
    """
    yes_qs = (
        Question.objects.filter(answers__baby=baby, answers__value=True)
        .exclude(age_min_months__isnull=True)
        .values_list('age_min_months', flat=True)
    )
    return max(yes_qs, default=0)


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

        age_months = _months_between(baby.date_of_birth, date.today())
        return qs.filter(
            Q(age_min_months__isnull=True) | Q(age_min_months__lte=age_months),
            Q(age_max_months__isnull=True) | Q(age_max_months__gte=age_months),
        )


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

        stage_months = compute_stage_months_for_baby(baby)
        stage_label = f"{stage_months} months"
        assessment, _ = BabyAssessment.objects.update_or_create(
            baby=baby,
            defaults={'stage_months': stage_months, 'stage_label': stage_label},
        )
        return Response(BabyAssessmentSerializer(assessment).data, status=status.HTTP_200_OK)
