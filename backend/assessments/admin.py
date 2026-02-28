from django.contrib import admin
from .models import BabyAnswer, BabyAssessment, Question


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['text', 'age_min_months', 'age_max_months', 'order', 'active', 'updated_at']
    list_filter = ['active']
    search_fields = ['text']
    ordering = ['order', 'text']


@admin.register(BabyAnswer)
class BabyAnswerAdmin(admin.ModelAdmin):
    list_display = ['baby', 'question', 'value', 'updated_at']
    list_filter = ['value', 'updated_at']
    search_fields = ['baby__name', 'question__text']


@admin.register(BabyAssessment)
class BabyAssessmentAdmin(admin.ModelAdmin):
    list_display = ['baby', 'stage_months', 'stage_label', 'computed_at']
    list_filter = ['computed_at']
    search_fields = ['baby__name']
