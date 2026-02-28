from django.contrib.contenttypes.models import ContentType
from rest_framework import serializers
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

MILESTONE_TYPE_TO_MODEL = {
    'language': LanguageMilestone,
    'motor': MotorSkill,
    'cognitive': CognitiveDevelopment,
    'social_emotional': SocialEmotional,
}


class BabySerializer(serializers.ModelSerializer):
    class Meta:
        model = Baby
        fields = ['id', 'user', 'name', 'date_of_birth', 'gender']
        read_only_fields = []


class JournalEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = JournalEntry
        fields = ['id', 'baby', 'date', 'content', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class BabyProgressMilestoneSerializer(serializers.ModelSerializer):
    milestone_id = serializers.UUIDField(source='object_id')

    class Meta:
        model = BabyProgressMilestone
        fields = ['id', 'milestone_type', 'milestone_id', 'milestone']
        read_only_fields = ['milestone']

    def validate(self, attrs):
        attrs = super().validate(attrs)
        mtype = attrs.get('milestone_type')
        model_class = MILESTONE_TYPE_TO_MODEL.get(mtype)
        if not model_class:
            raise serializers.ValidationError({'milestone_type': 'Invalid milestone type.'})
        return attrs

    def _set_content_type(self, validated_data):
        mtype = validated_data.get('milestone_type')
        mid = validated_data.get('object_id')
        if not (mtype and mid):
            return
        model_class = MILESTONE_TYPE_TO_MODEL.get(mtype)
        if model_class:
            validated_data['content_type'] = ContentType.objects.get_for_model(model_class)
            validated_data['object_id'] = str(mid)

    def create(self, validated_data):
        self._set_content_type(validated_data)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        self._set_content_type(validated_data)
        return super().update(instance, validated_data)


class BabyProgressSerializer(serializers.ModelSerializer):
    milestones = BabyProgressMilestoneSerializer(many=True, required=False)

    class Meta:
        model = BabyProgress
        fields = ['id', 'baby', 'achieved_date', 'notes', 'milestones']

    def create(self, validated_data):
        milestones_data = validated_data.pop('milestones', [])
        progress = BabyProgress.objects.create(**validated_data)
        for milestone_data in milestones_data:
            BabyProgressMilestone.objects.create(baby_progress=progress, **milestone_data)
        return progress

    def update(self, instance, validated_data):
        milestones_data = validated_data.pop('milestones', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if milestones_data is not None:
            instance.milestones.all().delete()
            for milestone_data in milestones_data:
                BabyProgressMilestone.objects.create(baby_progress=instance, **milestone_data)

        return instance


class LanguageMilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = LanguageMilestone
        fields = ['id', 'name', 'description', 'age_range_months', 'indicators']


class MotorSkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = MotorSkill
        fields = ['id', 'name', 'description', 'age_range_months', 'skill_type']


class CognitiveDevelopmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = CognitiveDevelopment
        fields = ['id', 'name', 'description', 'age_range_months', 'indicators']


class SocialEmotionalSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialEmotional
        fields = ['id', 'name', 'description', 'age_range_months', 'indicators']
