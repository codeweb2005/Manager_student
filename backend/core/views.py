from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.db.models import Q, Count, Avg
from .models import *
from .serializers import *

class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer

class MajorViewSet(viewsets.ModelViewSet):
    queryset = Major.objects.select_related('department').all()
    serializer_class = MajorSerializer

class ClassViewSet(viewsets.ModelViewSet):
    queryset = Class.objects.select_related('major').all()
    serializer_class = ClassSerializer

class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.select_related('user', 'class_assigned').all()
    serializer_class = StudentSerializer
    
    @action(detail=False, methods=['get'])
    def profile(self, request):
        try:
            student = Student.objects.select_related('user', 'class_assigned').get(user=request.user)
            serializer = StudentSerializer(student)
            return Response(serializer.data)
        except Student.DoesNotExist:
            return Response({'error': 'Student profile not found'}, status=404)
    
    @action(detail=False, methods=['get'])
    def enrollments(self, request):
        try:
            student = Student.objects.get(user=request.user)
            enrollments = Enrollment.objects.filter(student=student).select_related('course_section__subject')
            serializer = EnrollmentSerializer(enrollments, many=True)
            return Response(serializer.data)
        except Student.DoesNotExist:
            return Response({'error': 'Student not found'}, status=404)
    
    @action(detail=False, methods=['get'])
    def grades(self, request):
        try:
            student = Student.objects.get(user=request.user)
            enrollments = Enrollment.objects.filter(student=student).select_related('course_section__subject')
            grades = Grade.objects.filter(enrollment__in=enrollments).select_related('enrollment__course_section__subject')
            serializer = GradeSerializer(grades, many=True)
            return Response(serializer.data)
        except Student.DoesNotExist:
            return Response({'error': 'Student not found'}, status=404)
    
    @action(detail=True, methods=['get'])
    def student_grades(self, request, pk=None):
        student = self.get_object()
        enrollments = Enrollment.objects.filter(student=student).select_related('course_section__subject')
        grades = Grade.objects.filter(enrollment__in=enrollments).select_related('enrollment__course_section__subject')
        serializer = GradeSerializer(grades, many=True)
        return Response(serializer.data)

class TeacherViewSet(viewsets.ModelViewSet):
    queryset = Teacher.objects.select_related('user', 'department').all()
    serializer_class = TeacherSerializer
    
    @action(detail=True, methods=['get'])
    def courses(self, request, pk=None):
        teacher = self.get_object()
        courses = CourseSection.objects.filter(teacher=teacher).select_related('subject')
        serializer = CourseSectionSerializer(courses, many=True)
        return Response(serializer.data)

class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.select_related('department').all()
    serializer_class = SubjectSerializer

class CourseSectionViewSet(viewsets.ModelViewSet):
    queryset = CourseSection.objects.select_related('subject', 'teacher').all()
    serializer_class = CourseSectionSerializer
    
    @action(detail=True, methods=['get'])
    def students(self, request, pk=None):
        course_section = self.get_object()
        enrollments = Enrollment.objects.filter(course_section=course_section, status='enrolled').select_related('student')
        students = [enrollment.student for enrollment in enrollments]
        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)

class EnrollmentViewSet(viewsets.ModelViewSet):
    queryset = Enrollment.objects.select_related('student', 'course_section').all()
    serializer_class = EnrollmentSerializer
    
    def create(self, request, *args, **kwargs):
        try:
            # Get current student
            student = Student.objects.get(user=request.user)
            course_section_id = request.data.get('course_section')
            
            # Kiểm tra đã đăng ký chưa
            if Enrollment.objects.filter(student=student, course_section_id=course_section_id).exists():
                return Response({'error': 'Đã đăng ký môn học này'}, status=status.HTTP_400_BAD_REQUEST)
            
            # Create enrollment with current student
            data = request.data.copy()
            data['student'] = student.id
            
            serializer = self.get_serializer(data=data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except Student.DoesNotExist:
            return Response({'error': 'Student profile not found'}, status=status.HTTP_404_NOT_FOUND)

class GradeViewSet(viewsets.ModelViewSet):
    queryset = Grade.objects.select_related('enrollment__student', 'enrollment__course_section__subject').all()
    serializer_class = GradeSerializer
    
    def update(self, request, *args, **kwargs):
        # Lưu lịch sử chỉnh sửa điểm
        grade = self.get_object()
        old_data = {
            'old_midterm_score': grade.midterm_score,
            'old_final_score': grade.final_score,
            'old_total_score': grade.total_score,
        }
        
        response = super().update(request, *args, **kwargs)
        
        if response.status_code == 200:
            updated_grade = self.get_object()
            # Tạo user giả cho demo
            try:
                admin_user = User.objects.filter(role='admin').first()
                if admin_user:
                    GradeHistory.objects.create(
                        grade=updated_grade,
                        modified_by=admin_user,
                        new_midterm_score=updated_grade.midterm_score,
                        new_final_score=updated_grade.final_score,
                        new_total_score=updated_grade.total_score,
                        **old_data
                    )
            except:
                pass
        
        return response

class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [AllowAny]
    
    def create(self, request, *args, **kwargs):
        # Tạo user giả cho demo
        if not hasattr(request, 'user') or not request.user.is_authenticated:
            # Tạo notification với sender_id = 1 (admin user)
            data = request.data.copy()
            data['sender'] = 1
            serializer = self.get_serializer(data=data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return super().create(request, *args, **kwargs)

class CourseMaterialViewSet(viewsets.ModelViewSet):
    queryset = CourseMaterial.objects.select_related('course_section', 'uploaded_by').all()
    serializer_class = CourseMaterialSerializer

class ExamScheduleViewSet(viewsets.ModelViewSet):
    queryset = ExamSchedule.objects.select_related('course_section__subject').all()
    serializer_class = ExamScheduleSerializer