from rest_framework import serializers

from .models import BabyAnswer, BabyAssessment, Question


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = [
            'id',
            'text',
            'age_min_months',
            'age_max_months',
            'order',
            'active',
        ]


class BabyAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = BabyAnswer
        fields = ['id', 'baby', 'question', 'value', 'updated_at']
        read_only_fields = ['updated_at']


class BabyAssessmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = BabyAssessment
        fields = ['baby', 'stage_months', 'stage_label', 'computed_at']
        read_only_fields = ['computed_at']


class SubmitAnswerItemSerializer(serializers.Serializer):
    question = serializers.UUIDField()
    value = serializers.BooleanField()


class SubmitAnswersSerializer(serializers.Serializer):
    baby = serializers.UUIDField()
    answers = SubmitAnswerItemSerializer(many=True)
