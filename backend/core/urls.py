from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import *
from . import auth_views

router = DefaultRouter()
router.register(r'departments', DepartmentViewSet)
router.register(r'majors', MajorViewSet)
router.register(r'classes', ClassViewSet)
router.register(r'students', StudentViewSet)
router.register(r'teachers', TeacherViewSet)
router.register(r'subjects', SubjectViewSet)
router.register(r'course-sections', CourseSectionViewSet)
router.register(r'enrollments', EnrollmentViewSet)
router.register(r'grades', GradeViewSet)
router.register(r'notifications', NotificationViewSet)
router.register(r'course-materials', CourseMaterialViewSet)
router.register(r'exam-schedules', ExamScheduleViewSet)

urlpatterns = [
    path('api/auth/login/', auth_views.login, name='login'),
    path('api/auth/logout/', auth_views.logout, name='logout'),
    path('api/auth/verify/', auth_views.verify_token, name='verify-token'),
    path('api/', include(router.urls)),
]