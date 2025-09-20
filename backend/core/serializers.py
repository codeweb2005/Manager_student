from rest_framework import serializers
from .models import *

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'is_active']

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = '__all__'

class MajorSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)
    
    class Meta:
        model = Major
        fields = '__all__'

class ClassSerializer(serializers.ModelSerializer):
    major_name = serializers.CharField(source='major.name', read_only=True)
    
    class Meta:
        model = Class
        fields = '__all__'

class StudentSerializer(serializers.ModelSerializer):
    user_info = UserSerializer(source='user', read_only=True)
    class_name = serializers.CharField(source='class_assigned.name', read_only=True)
    
    class Meta:
        model = Student
        exclude = ['user']
    
    def validate(self, data):
        print(f"StudentSerializer received data: {data}")
        
        # Convert empty strings to None for optional fields
        for field in ['date_of_birth', 'gender', 'phone', 'address', 'enrollment_date']:
            if field in data and data[field] == '':
                data[field] = None
        
        # Handle class_assigned
        if 'class_assigned' in data and data['class_assigned'] == '':
            data['class_assigned'] = None
            
        print(f"StudentSerializer cleaned data: {data}")
        return data
    
    def create(self, validated_data):
        # Create user automatically
        student_code = validated_data['student_code']
        user = User.objects.create_user(
            username=student_code,
            email=f"{student_code}@student.sgu.edu.vn",
            password='admin123',
            role='student'
        )
        validated_data['user'] = user
        return super().create(validated_data)

class TeacherSerializer(serializers.ModelSerializer):
    user_info = UserSerializer(source='user', read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    
    class Meta:
        model = Teacher
        exclude = ['user']
    
    def create(self, validated_data):
        # Create user automatically
        teacher_code = validated_data['teacher_code']
        user = User.objects.create_user(
            username=teacher_code,
            email=f"{teacher_code}@teacher.sgu.edu.vn",
            password='123456',
            role='teacher'
        )
        validated_data['user'] = user
        return super().create(validated_data)

class SubjectSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)
    
    class Meta:
        model = Subject
        fields = '__all__'

class CourseSectionSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    teacher_name = serializers.CharField(source='teacher.full_name', read_only=True)
    enrolled_count = serializers.SerializerMethodField()
    
    class Meta:
        model = CourseSection
        fields = '__all__'
    
    def get_enrolled_count(self, obj):
        return obj.enrollment_set.filter(status='enrolled').count()

class EnrollmentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    course_name = serializers.CharField(source='course_section.subject.name', read_only=True)
    
    class Meta:
        model = Enrollment
        fields = '__all__'

class GradeSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='enrollment.student.full_name', read_only=True)
    subject_name = serializers.CharField(source='enrollment.course_section.subject.name', read_only=True)
    
    class Meta:
        model = Grade
        fields = '__all__'

class NotificationSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.username', read_only=True)
    
    class Meta:
        model = Notification
        fields = '__all__'

class CourseMaterialSerializer(serializers.ModelSerializer):
    uploaded_by_name = serializers.CharField(source='uploaded_by.username', read_only=True)
    
    class Meta:
        model = CourseMaterial
        fields = '__all__'

class ExamScheduleSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='course_section.subject.name', read_only=True)
    
    class Meta:
        model = ExamSchedule
        fields = '__all__'