import uuid
from django.db import models
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType


class Baby(models.Model):
    """ERD: babies. One user can have many babies."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='babies',
        db_column='userId',
    )
    name = models.CharField(max_length=200)
    date_of_birth = models.DateField()
    gender = models.CharField(max_length=20)

    class Meta:
        db_table = 'babies'

    def __str__(self):
        return self.name


class LanguageMilestone(models.Model):
    """ERD: language_milestones. Reference table for language milestones."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    age_range_months = models.CharField(max_length=50, blank=True)
    indicators = models.TextField(blank=True)

    class Meta:
        db_table = 'language_milestones'

    def __str__(self):
        return self.name


class MotorSkill(models.Model):
    """ERD: motor_skills. Reference table for motor skill milestones."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    age_range_months = models.CharField(max_length=50, blank=True)
    skill_type = models.CharField(max_length=100, blank=True)

    class Meta:
        db_table = 'motor_skills'

    def __str__(self):
        return self.name


class CognitiveDevelopment(models.Model):
    """ERD: cognitive_development. Reference table for cognitive milestones."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    age_range_months = models.CharField(max_length=50, blank=True)
    indicators = models.TextField(blank=True)

    class Meta:
        db_table = 'cognitive_development'

    def __str__(self):
        return self.name


class SocialEmotional(models.Model):
    """ERD: social_emotional. Reference table for social-emotional milestones."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    age_range_months = models.CharField(max_length=50, blank=True)
    indicators = models.TextField(blank=True)

    class Meta:
        db_table = 'social_emotional'

    def __str__(self):
        return self.name


class BabyProgress(models.Model):
    """
    ERD: baby_progress.
    Represents a single progress entry/check-in for a baby.
    Each entry can be linked to multiple milestones via BabyProgressMilestone.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    baby = models.ForeignKey(
        Baby,
        on_delete=models.CASCADE,
        related_name='progress_entries',
        db_column='babyId',
    )
    achieved_date = models.DateField(db_column='achievedDate')
    notes = models.TextField(blank=True)

    class Meta:
        db_table = 'baby_progress'

    def __str__(self):
        return f"{self.baby.name} – {self.achieved_date}"


class JournalEntry(models.Model):
    """
    Journal entry for a baby. Date is the day the entry is about (user input).
    Multiple entries per baby per day allowed.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    baby = models.ForeignKey(
        Baby,
        on_delete=models.CASCADE,
        related_name='journal_entries',
        db_column='babyId',
    )
    date = models.DateField(db_column='entryDate')  # day the entry is about
    title = models.CharField(max_length=200, blank=True, db_column='title')
    content = models.TextField(blank=True, db_column='content')
    image = models.ImageField(
        upload_to='journal/',
        blank=True,
        null=True,
        db_column='image',
    )
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')

    class Meta:
        db_table = 'journal_entries'
        ordering = ['-date', '-created_at']

    def __str__(self):
        return f"{self.baby.name} – {self.date}"


class JournalEntryImage(models.Model):
    """Multiple images per journal entry."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    entry = models.ForeignKey(
        JournalEntry,
        on_delete=models.CASCADE,
        related_name='images',
        db_column='entryId',
    )
    image = models.ImageField(upload_to='journal/', db_column='image')
    order = models.PositiveIntegerField(default=0, db_column='order')

    class Meta:
        db_table = 'journal_entry_images'
        ordering = ['order']

    def __str__(self):
        return f"Image for {self.entry}"


class BabyProgressMilestone(models.Model):
    """
    Join table to allow one BabyProgress entry to reference multiple milestones
    across the four milestone tables.
    """
    MILESTONE_TYPE_CHOICES = [
        ('language', 'Language'),
        ('motor', 'Motor'),
        ('cognitive', 'Cognitive'),
        ('social_emotional', 'Social/Emotional'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    baby_progress = models.ForeignKey(
        BabyProgress,
        on_delete=models.CASCADE,
        related_name='milestones',
        db_column='babyProgressId',
    )
    milestone_type = models.CharField(max_length=20, choices=MILESTONE_TYPE_CHOICES, db_column='milestoneType')
    # Polymorphic link to one of: LanguageMilestone, MotorSkill, CognitiveDevelopment, SocialEmotional
    content_type = models.ForeignKey(ContentType, on_delete=models.CASCADE)
    object_id = models.CharField(max_length=36, db_column='milestoneId')
    milestone = GenericForeignKey('content_type', 'object_id')

    class Meta:
        db_table = 'baby_progress_milestones'

    def __str__(self):
        return f"{self.baby_progress.baby.name} – {self.milestone_type}"
