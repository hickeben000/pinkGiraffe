from django.urls import path

from . import views

urlpatterns = [
    path('questions/', views.QuestionList.as_view(), name='question-list'),
    path('questionnaire/', views.Questionnaire.as_view(), name='questionnaire'),
    path('answers/', views.BabyAnswerList.as_view(), name='baby-answer-list'),
    path('submit/', views.SubmitAnswers.as_view(), name='submit-answers'),
    path('baby/<uuid:baby_id>/', views.BabyAssessmentDetail.as_view(), name='baby-assessment-detail'),
]

