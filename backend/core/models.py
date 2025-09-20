from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator, MaxValueValidator

class User(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('student', 'Student'),
        ('teacher', 'Teacher'),
    ]
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)
    is_active = models.BooleanField(default=True)

class Department(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=10, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Major(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=10, unique=True)
    department = models.ForeignKey(Department, on_delete=models.CASCADE)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Class(models.Model):
    name = models.CharField(max_length=50)
    code = models.CharField(max_length=20, unique=True)
    major = models.ForeignKey(Major, on_delete=models.CASCADE)
    academic_year = models.CharField(max_length=10)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Student(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('suspended', 'Suspended'),
        ('graduated', 'Graduated'),
    ]
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    student_code = models.CharField(max_length=20, unique=True)
    full_name = models.CharField(max_length=100)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, null=True, blank=True)
    phone = models.CharField(max_length=15, blank=True)
    address = models.TextField(blank=True)
    class_assigned = models.ForeignKey(Class, on_delete=models.SET_NULL, null=True, blank=True)
    enrollment_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='active')

    def __str__(self):
        return f"{self.student_code} - {self.full_name}"

    def get_gpa(self):
        """Tính GPA của sinh viên"""
        from django.db.models import Avg
        grades = Grade.objects.filter(enrollment__student=self)
        avg_gpa = grades.aggregate(avg_gpa=Avg('grade_points'))['avg_gpa']
        return round(avg_gpa, 2) if avg_gpa else 0.0

    def get_academic_ranking(self):
        """Xếp loại học lực của sinh viên"""
        gpa = self.get_gpa()
        if gpa >= 3.6:
            return 'Xuất sắc'
        elif gpa >= 3.2:
            return 'Giỏi'
        elif gpa >= 2.5:
            return 'Khá'
        elif gpa >= 2.0:
            return 'Trung bình'
        else:
            return 'Yếu'

class Teacher(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    teacher_code = models.CharField(max_length=20, unique=True)
    full_name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15, blank=True)
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True)
    position = models.CharField(max_length=50, blank=True)
    degree = models.CharField(max_length=50, blank=True)

    def __str__(self):
        return f"{self.teacher_code} - {self.full_name}"

class Subject(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)
    credits = models.IntegerField(validators=[MinValueValidator(1)])
    theory_hours = models.IntegerField(default=0)
    practice_hours = models.IntegerField(default=0)
    department = models.ForeignKey(Department, on_delete=models.CASCADE)
    description = models.TextField(blank=True)

    def __str__(self):
        return f"{self.code} - {self.name}"

class SubjectPrerequisite(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='prerequisites')
    prerequisite_subject = models.ForeignKey(Subject, on_delete=models.CASCADE)

    class Meta:
        unique_together = ['subject', 'prerequisite_subject']

class Curriculum(models.Model):
    major = models.ForeignKey(Major, on_delete=models.CASCADE)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    semester = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(8)])
    is_required = models.BooleanField(default=True)

    class Meta:
        unique_together = ['major', 'subject']

class CourseSection(models.Model):
    STATUS_CHOICES = [
        ('open', 'Open'),
        ('closed', 'Closed'),
        ('cancelled', 'Cancelled'),
    ]
    
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    teacher = models.ForeignKey(Teacher, on_delete=models.CASCADE)
    section_code = models.CharField(max_length=20, unique=True)
    semester = models.CharField(max_length=10)
    academic_year = models.CharField(max_length=10)
    max_students = models.IntegerField(default=50)
    schedule = models.TextField(blank=True)
    room = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='open')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.section_code} - {self.subject.name}"

class Enrollment(models.Model):
    STATUS_CHOICES = [
        ('enrolled', 'Enrolled'),
        ('dropped', 'Dropped'),
        ('completed', 'Completed'),
    ]
    
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    course_section = models.ForeignKey(CourseSection, on_delete=models.CASCADE)
    enrollment_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='enrolled')

    class Meta:
        unique_together = ['student', 'course_section']

class Grade(models.Model):
    enrollment = models.OneToOneField(Enrollment, on_delete=models.CASCADE)
    midterm_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True,
                                       validators=[MinValueValidator(0), MaxValueValidator(10)])
    final_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True,
                                     validators=[MinValueValidator(0), MaxValueValidator(10)])
    total_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True,
                                     validators=[MinValueValidator(0), MaxValueValidator(10)])
    letter_grade = models.CharField(max_length=2, blank=True)
    grade_points = models.DecimalField(max_digits=3, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    def save(self, *args, **kwargs):
        if self.midterm_score and self.final_score:
            from decimal import Decimal
            self.total_score = (self.midterm_score * Decimal('0.4')) + (self.final_score * Decimal('0.6'))
            
            if self.total_score >= Decimal('8.5'):
                self.letter_grade, self.grade_points = 'A', Decimal('4.0')
            elif self.total_score >= Decimal('7.0'):
                self.letter_grade, self.grade_points = 'B', Decimal('3.0')
            elif self.total_score >= Decimal('5.5'):
                self.letter_grade, self.grade_points = 'C', Decimal('2.0')
            elif self.total_score >= Decimal('4.0'):
                self.letter_grade, self.grade_points = 'D', Decimal('1.0')
            else:
                self.letter_grade, self.grade_points = 'F', Decimal('0.0')
        super().save(*args, **kwargs)

    def get_academic_ranking(self):
        """Tính xếp loại học lực dựa trên GPA"""
        from django.db.models import Avg
        grades = Grade.objects.filter(enrollment__student=self.enrollment.student)
        avg_gpa = grades.aggregate(avg_gpa=Avg('grade_points'))['avg_gpa']
        
        if avg_gpa is None:
            return 'Chưa có điểm'
        elif avg_gpa >= 3.6:
            return 'Xuất sắc'
        elif avg_gpa >= 3.2:
            return 'Giỏi'
        elif avg_gpa >= 2.5:
            return 'Khá'
        elif avg_gpa >= 2.0:
            return 'Trung bình'
        else:
            return 'Yếu'

class GradeHistory(models.Model):
    grade = models.ForeignKey(Grade, on_delete=models.CASCADE)
    old_midterm_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    old_final_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    old_total_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    new_midterm_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    new_final_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    new_total_score = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    modified_by = models.ForeignKey(User, on_delete=models.CASCADE)
    modified_at = models.DateTimeField(auto_now_add=True)
    reason = models.TextField(blank=True)

class Notification(models.Model):
    TARGET_CHOICES = [
        ('all', 'All'),
        ('students', 'Students'),
        ('teachers', 'Teachers'),
        ('class', 'Class'),
        ('department', 'Department'),
    ]
    
    title = models.CharField(max_length=200)
    content = models.TextField()
    sender = models.ForeignKey(User, on_delete=models.CASCADE)
    target_type = models.CharField(max_length=15, choices=TARGET_CHOICES)
    target_id = models.IntegerField(null=True, blank=True)
    is_urgent = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

class CourseMaterial(models.Model):
    course_section = models.ForeignKey(CourseSection, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    file_path = models.FileField(upload_to='course_materials/')
    file_type = models.CharField(max_length=10, blank=True)
    file_size = models.IntegerField(null=True, blank=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE)
    uploaded_at = models.DateTimeField(auto_now_add=True)

class ExamSchedule(models.Model):
    EXAM_TYPES = [
        ('midterm', 'Midterm'),
        ('final', 'Final'),
        ('makeup', 'Makeup'),
    ]
    
    course_section = models.ForeignKey(CourseSection, on_delete=models.CASCADE)
    exam_type = models.CharField(max_length=10, choices=EXAM_TYPES)
    exam_date = models.DateTimeField()
    duration = models.IntegerField()
    room = models.CharField(max_length=20, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)