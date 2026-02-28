from django.contrib import admin
from .models import (
    Baby,
    BabyProgress,
    BabyProgressMilestone,
    JournalEntry,
    LanguageMilestone,
    MotorSkill,
    CognitiveDevelopment,
    SocialEmotional,
)


@admin.register(Baby)
class BabyAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'date_of_birth', 'gender']
    list_filter = ['gender']
    search_fields = ['name', 'user__email']


@admin.register(BabyProgress)
class BabyProgressAdmin(admin.ModelAdmin):
    list_display = ['baby', 'achieved_date']
    list_filter = ['achieved_date']
    search_fields = ['baby__name', 'notes']


@admin.register(JournalEntry)
class JournalEntryAdmin(admin.ModelAdmin):
    list_display = ['baby', 'date', 'content_preview', 'created_at']
    list_filter = ['date', 'baby']
    search_fields = ['baby__name', 'content']
    date_hierarchy = 'date'

    def content_preview(self, obj):
        return (obj.content[:60] + '…') if obj.content and len(obj.content) > 60 else (obj.content or '')

    content_preview.short_description = 'Content'


@admin.register(BabyProgressMilestone)
class BabyProgressMilestoneAdmin(admin.ModelAdmin):
    list_display = ['baby_progress', 'milestone_type', 'content_type', 'object_id']
    list_filter = ['milestone_type']
    search_fields = ['baby_progress__baby__name']


@admin.register(LanguageMilestone)
class LanguageMilestoneAdmin(admin.ModelAdmin):
    list_display = ['name', 'age_range_months']
    search_fields = ['name', 'description']


@admin.register(MotorSkill)
class MotorSkillAdmin(admin.ModelAdmin):
    list_display = ['name', 'skill_type', 'age_range_months']
    search_fields = ['name', 'description']


@admin.register(CognitiveDevelopment)
class CognitiveDevelopmentAdmin(admin.ModelAdmin):
    list_display = ['name', 'age_range_months']
    search_fields = ['name', 'description']


@admin.register(SocialEmotional)
class SocialEmotionalAdmin(admin.ModelAdmin):
    list_display = ['name', 'age_range_months']
    search_fields = ['name', 'description']
