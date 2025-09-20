from django.contrib import admin
from .models import *

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'role', 'is_active']
    list_filter = ['role', 'is_active']
    search_fields = ['username', 'email']

@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'created_at']
    search_fields = ['name', 'code']

@admin.register(Major)
class MajorAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'department']
    list_filter = ['department']
    search_fields = ['name', 'code']

@admin.register(Class)
class ClassAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'major', 'academic_year']
    list_filter = ['major', 'academic_year']
    search_fields = ['name', 'code']

@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ['student_code', 'full_name', 'class_assigned', 'status']
    list_filter = ['status', 'class_assigned']
    search_fields = ['student_code', 'full_name']

@admin.register(Teacher)
class TeacherAdmin(admin.ModelAdmin):
    list_display = ['teacher_code', 'full_name', 'department', 'position']
    list_filter = ['department', 'position']
    search_fields = ['teacher_code', 'full_name']

@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ['code', 'name', 'credits', 'department']
    list_filter = ['department', 'credits']
    search_fields = ['code', 'name']

@admin.register(CourseSection)
class CourseSectionAdmin(admin.ModelAdmin):
    list_display = ['section_code', 'subject', 'teacher', 'semester', 'status']
    list_filter = ['status', 'semester', 'academic_year']
    search_fields = ['section_code']

@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['student', 'course_section', 'status', 'enrollment_date']
    list_filter = ['status', 'enrollment_date']

@admin.register(Grade)
class GradeAdmin(admin.ModelAdmin):
    list_display = ['enrollment', 'midterm_score', 'final_score', 'total_score', 'letter_grade']
    list_filter = ['letter_grade']

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ['title', 'sender', 'target_type', 'is_urgent', 'created_at']
    list_filter = ['target_type', 'is_urgent', 'created_at']