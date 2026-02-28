from rest_framework import generics
from rest_framework.permissions import AllowAny
from .models import (
    Baby,
    BabyProgress,
    JournalEntry,
    LanguageMilestone,
    MotorSkill,
    CognitiveDevelopment,
    SocialEmotional,
)
from .serializers import (
    BabySerializer,
    BabyProgressSerializer,
    JournalEntrySerializer,
    LanguageMilestoneSerializer,
    MotorSkillSerializer,
    CognitiveDevelopmentSerializer,
    SocialEmotionalSerializer,
)


class BabyListCreate(generics.ListCreateAPIView):
    queryset = Baby.objects.all().order_by('name')
    serializer_class = BabySerializer
    authentication_classes = []
    permission_classes = [AllowAny]


class BabyDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Baby.objects.all()
    serializer_class = BabySerializer
    authentication_classes = []
    permission_classes = [AllowAny]


class BabyProgressListCreate(generics.ListCreateAPIView):
    queryset = BabyProgress.objects.all().order_by('-achieved_date')
    serializer_class = BabyProgressSerializer


class BabyProgressDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = BabyProgress.objects.all()
    serializer_class = BabyProgressSerializer


class JournalEntryListCreate(generics.ListCreateAPIView):
    serializer_class = JournalEntrySerializer
    authentication_classes = []
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = JournalEntry.objects.all().order_by('-date', '-created_at')
        baby_id = self.request.query_params.get('baby')
        if baby_id:
            qs = qs.filter(baby_id=baby_id)
        return qs


class JournalEntryDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = JournalEntry.objects.all()
    serializer_class = JournalEntrySerializer
    authentication_classes = []  # Bypass SessionAuthentication CSRF for mobile app
    permission_classes = [AllowAny]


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
