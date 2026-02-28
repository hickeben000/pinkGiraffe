from rest_framework import generics
from .models import (
    Baby,
    BabyProgress,
    LanguageMilestone,
    MotorSkill,
    CognitiveDevelopment,
    SocialEmotional,
)
from .serializers import (
    BabySerializer,
    BabyProgressSerializer,
    LanguageMilestoneSerializer,
    MotorSkillSerializer,
    CognitiveDevelopmentSerializer,
    SocialEmotionalSerializer,
)


class BabyListCreate(generics.ListCreateAPIView):
    queryset = Baby.objects.all().order_by('name')
    serializer_class = BabySerializer


class BabyDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Baby.objects.all()
    serializer_class = BabySerializer


class BabyProgressListCreate(generics.ListCreateAPIView):
    queryset = BabyProgress.objects.all().order_by('-achieved_date')
    serializer_class = BabyProgressSerializer


class BabyProgressDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = BabyProgress.objects.all()
    serializer_class = BabyProgressSerializer


class LanguageMilestoneListCreate(generics.ListCreateAPIView):
    queryset = LanguageMilestone.objects.all().order_by('name')
    serializer_class = LanguageMilestoneSerializer


class LanguageMilestoneDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = LanguageMilestone.objects.all()
    serializer_class = LanguageMilestoneSerializer


class MotorSkillListCreate(generics.ListCreateAPIView):
    queryset = MotorSkill.objects.all().order_by('name')
    serializer_class = MotorSkillSerializer


class MotorSkillDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = MotorSkill.objects.all()
    serializer_class = MotorSkillSerializer


class CognitiveDevelopmentListCreate(generics.ListCreateAPIView):
    queryset = CognitiveDevelopment.objects.all().order_by('name')
    serializer_class = CognitiveDevelopmentSerializer


class CognitiveDevelopmentDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = CognitiveDevelopment.objects.all()
    serializer_class = CognitiveDevelopmentSerializer


class SocialEmotionalListCreate(generics.ListCreateAPIView):
    queryset = SocialEmotional.objects.all().order_by('name')
    serializer_class = SocialEmotionalSerializer


class SocialEmotionalDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = SocialEmotional.objects.all()
    serializer_class = SocialEmotionalSerializer
