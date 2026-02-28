from django.contrib.contenttypes.models import ContentType
from rest_framework import serializers
from .models import (
    Baby,
    BabyProgress,
    BabyProgressMilestone,
    JournalEntry,
    JournalEntryImage,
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


class JournalEntryImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = JournalEntryImage
        fields = ['id', 'image', 'image_url', 'order']

    def get_image_url(self, obj):
        if not obj.image:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url


class JournalEntrySerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    images = serializers.SerializerMethodField()
    image_base64 = serializers.CharField(
        required=False, allow_blank=True, write_only=True, allow_null=True
    )
    images_base64 = serializers.ListField(
        child=serializers.CharField(allow_blank=True),
        required=False,
        write_only=True,
    )

    class Meta:
        model = JournalEntry
        fields = [
            'id', 'baby', 'date', 'title', 'content', 'image', 'image_url',
            'images', 'image_base64', 'images_base64',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']

    def get_image_url(self, obj):
        if not obj.image:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url

    def get_images(self, obj):
        imgs = obj.images.all().order_by('order')
        return JournalEntryImageSerializer(imgs, many=True, context=self.context).data

    def _decode_and_save_images(self, instance, bases64_list):
        from base64 import b64decode
        from django.core.files.base import ContentFile

        for i, data in enumerate(bases64_list):
            if not data or not isinstance(data, str):
                continue
            if ',' in data:
                data = data.split(',', 1)[1]
            try:
                decoded = b64decode(data)
                img = JournalEntryImage(entry=instance, order=i)
                img.image.save(f'image_{i}.jpg', ContentFile(decoded), save=True)
            except Exception:
                pass

    def create(self, validated_data):
        from base64 import b64decode
        from django.core.files.base import ContentFile

        image_base64 = validated_data.pop('image_base64', None)
        images_base64 = validated_data.pop('images_base64', None) or []
        instance = super().create(validated_data)
        all_b64 = []
        if image_base64:
            all_b64.append(image_base64)
        all_b64.extend(images_base64)
        if all_b64:
            self._decode_and_save_images(instance, all_b64)
        return instance

    def update(self, instance, validated_data):
        image_base64 = validated_data.pop('image_base64', None)
        images_base64 = validated_data.pop('images_base64', None)
        instance = super().update(instance, validated_data)
        if images_base64 is not None or image_base64:
            all_b64 = []
            if image_base64:
                all_b64.append(image_base64)
            if images_base64:
                all_b64.extend(images_base64)
            if all_b64:
                self._decode_and_save_images(instance, all_b64)
        return instance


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
