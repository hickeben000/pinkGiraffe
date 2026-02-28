from django.urls import path
from . import views

urlpatterns = [
    path('', views.BabyListCreate.as_view(), name='baby-list-create'),
    path('<uuid:pk>/', views.BabyDetail.as_view(), name='baby-detail'),
    path('journal/', views.JournalEntryListCreate.as_view(), name='journal-list-create'),
    path('journal/<uuid:pk>/', views.JournalEntryDetail.as_view(), name='journal-detail'),
    path('progress/', views.BabyProgressListCreate.as_view(), name='baby-progress-list-create'),
    path('progress/<uuid:pk>/', views.BabyProgressDetail.as_view(), name='baby-progress-detail'),
    path('milestones/language/', views.LanguageMilestoneListCreate.as_view(), name='language-milestone-list'),
    path('milestones/language/<uuid:pk>/', views.LanguageMilestoneDetail.as_view(), name='language-milestone-detail'),
    path('milestones/motor/', views.MotorSkillListCreate.as_view(), name='motor-skill-list'),
    path('milestones/motor/<uuid:pk>/', views.MotorSkillDetail.as_view(), name='motor-skill-detail'),
    path('milestones/cognitive/', views.CognitiveDevelopmentListCreate.as_view(), name='cognitive-list'),
    path('milestones/cognitive/<uuid:pk>/', views.CognitiveDevelopmentDetail.as_view(), name='cognitive-detail'),
    path('milestones/social-emotional/', views.SocialEmotionalListCreate.as_view(), name='social-emotional-list'),
    path('milestones/social-emotional/<uuid:pk>/', views.SocialEmotionalDetail.as_view(), name='social-emotional-detail'),
]
