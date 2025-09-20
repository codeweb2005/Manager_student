# Student Management System Backend

## Cài đặt

1. Tạo virtual environment:
```bash
python -m venv venv
venv\Scripts\activate  # Windows
```

2. Cài đặt dependencies:
```bash
pip install -r requirements.txt
```

3. Cấu hình database:
- Tạo file `.env` từ `.env.example`
- Cập nhật thông tin database MySQL

4. Chạy migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

5. Tạo superuser:
```bash
python manage.py createsuperuser
```

6. Chạy server:
```bash
python manage.py runserver
```

## API Endpoints

- `/api/departments/` - Quản lý khoa
- `/api/majors/` - Quản lý ngành
- `/api/classes/` - Quản lý lớp
- `/api/students/` - Quản lý sinh viên
- `/api/teachers/` - Quản lý giảng viên
- `/api/subjects/` - Quản lý môn học
- `/api/course-sections/` - Quản lý lớp học phần
- `/api/enrollments/` - Quản lý đăng ký học phần
- `/api/grades/` - Quản lý điểm số
- `/api/notifications/` - Quản lý thông báo
- `/api/course-materials/` - Quản lý tài liệu
- `/api/exam-schedules/` - Quản lý lịch thi

## Tính năng chính

- Authentication & Authorization theo role (admin, student, teacher)
- CRUD operations cho tất cả entities
- Tự động tính điểm tổng kết và điểm chữ
- Lưu lịch sử chỉnh sửa điểm
- Kiểm tra điều kiện đăng ký học phần
- Thông báo theo target group
- Upload tài liệu môn học