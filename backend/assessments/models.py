import uuid
from django.db import models


class Question(models.Model):
    """
    A yes/no question shown to a parent.
    Optional age range fields let us serve age-appropriate questions.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    text = models.TextField()
    age_min_months = models.PositiveSmallIntegerField(null=True, blank=True)
    age_max_months = models.PositiveSmallIntegerField(null=True, blank=True)
    order = models.IntegerField(default=0)
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'questions'
        ordering = ['order', 'text']

    def __str__(self):
        return self.text[:80]


class BabyAnswer(models.Model):
    """Latest answer for a given baby + question (overwritten on resubmit)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    baby = models.ForeignKey(
        'babies.Baby',
        on_delete=models.CASCADE,
        related_name='answers',
        db_column='babyId',
    )
    question = models.ForeignKey(
        Question,
        on_delete=models.CASCADE,
        related_name='answers',
        db_column='questionId',
    )
    value = models.BooleanField()
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'baby_answers'
        constraints = [
            models.UniqueConstraint(fields=['baby', 'question'], name='uniq_baby_question_answer'),
        ]

    def __str__(self):
        return f"{self.baby.name}: {self.question_id}={self.value}"


class BabyAssessment(models.Model):
    """Computed overall stage for a baby based on latest answers."""

    baby = models.OneToOneField(
        'babies.Baby',
        on_delete=models.CASCADE,
        related_name='assessment',
        primary_key=True,
        db_column='babyId',
    )
    stage_months = models.PositiveSmallIntegerField(default=0)
    stage_label = models.CharField(max_length=100, default='0 months')
    computed_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'baby_assessments'

    def __str__(self):
        return f"{self.baby.name}: {self.stage_label}"
