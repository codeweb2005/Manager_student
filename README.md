# Hệ thống Quản lý Sinh viên - Thiết kế Cơ sở Dữ liệu

## Các Bảng và Ràng buộc

### 1. Bảng Users (Người dùng)
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role ENUM('admin', 'student', 'teacher') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 2. Bảng Departments (Khoa)
```sql
CREATE TABLE departments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Bảng Majors (Ngành học)
```sql
CREATE TABLE majors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    department_id INT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);
```

### 4. Bảng Classes (Lớp học)
```sql
CREATE TABLE classes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    major_id INT NOT NULL,
    academic_year VARCHAR(10) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (major_id) REFERENCES majors(id) ON DELETE CASCADE
);
```

### 5. Bảng Students (Sinh viên)
```sql
CREATE TABLE students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE NOT NULL,
    student_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    phone VARCHAR(15),
    address TEXT,
    class_id INT,
    enrollment_date DATE,
    status ENUM('active', 'suspended', 'graduated') DEFAULT 'active',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL
);
```

### 6. Bảng Teachers (Giảng viên)
```sql
CREATE TABLE teachers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE NOT NULL,
    teacher_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    department_id INT,
    position VARCHAR(50),
    degree VARCHAR(50),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);
```

### 7. Bảng Subjects (Môn học)
```sql
CREATE TABLE subjects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    credits INT NOT NULL CHECK (credits > 0),
    theory_hours INT DEFAULT 0,
    practice_hours INT DEFAULT 0,
    department_id INT NOT NULL,
    description TEXT,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);
```

### 8. Bảng Subject Prerequisites (Môn tiên quyết)
```sql
CREATE TABLE subject_prerequisites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_id INT NOT NULL,
    prerequisite_subject_id INT NOT NULL,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    FOREIGN KEY (prerequisite_subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    UNIQUE KEY unique_prerequisite (subject_id, prerequisite_subject_id)
);
```

### 9. Bảng Curriculum (Chương trình đào tạo)
```sql
CREATE TABLE curriculum (
    id INT PRIMARY KEY AUTO_INCREMENT,
    major_id INT NOT NULL,
    subject_id INT NOT NULL,
    semester INT NOT NULL CHECK (semester BETWEEN 1 AND 8),
    is_required BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (major_id) REFERENCES majors(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    UNIQUE KEY unique_curriculum (major_id, subject_id)
);
```

### 10. Bảng Course Sections (Lớp học phần)
```sql
CREATE TABLE course_sections (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_id INT NOT NULL,
    teacher_id INT NOT NULL,
    section_code VARCHAR(20) UNIQUE NOT NULL,
    semester VARCHAR(10) NOT NULL,
    academic_year VARCHAR(10) NOT NULL,
    max_students INT DEFAULT 50,
    schedule TEXT,
    room VARCHAR(20),
    status ENUM('open', 'closed', 'cancelled') DEFAULT 'open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
);
```

### 11. Bảng Enrollments (Đăng ký học phần)
```sql
CREATE TABLE enrollments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    course_section_id INT NOT NULL,
    enrollment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('enrolled', 'dropped', 'completed') DEFAULT 'enrolled',
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (course_section_id) REFERENCES course_sections(id) ON DELETE CASCADE,
    UNIQUE KEY unique_enrollment (student_id, course_section_id)
);
```

### 12. Bảng Grades (Điểm số)
```sql
CREATE TABLE grades (
    id INT PRIMARY KEY AUTO_INCREMENT,
    enrollment_id INT NOT NULL,
    midterm_score DECIMAL(4,2) CHECK (midterm_score BETWEEN 0 AND 10),
    final_score DECIMAL(4,2) CHECK (final_score BETWEEN 0 AND 10),
    total_score DECIMAL(4,2) CHECK (total_score BETWEEN 0 AND 10),
    letter_grade CHAR(2),
    grade_points DECIMAL(3,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by INT,
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE,
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
);
```

### 13. Bảng Grade History (Lịch sử chỉnh sửa điểm)
```sql
CREATE TABLE grade_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    grade_id INT NOT NULL,
    old_midterm_score DECIMAL(4,2),
    old_final_score DECIMAL(4,2),
    old_total_score DECIMAL(4,2),
    new_midterm_score DECIMAL(4,2),
    new_final_score DECIMAL(4,2),
    new_total_score DECIMAL(4,2),
    modified_by INT NOT NULL,
    modified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reason TEXT,
    FOREIGN KEY (grade_id) REFERENCES grades(id) ON DELETE CASCADE,
    FOREIGN KEY (modified_by) REFERENCES users(id) ON DELETE CASCADE
);
```

### 14. Bảng Notifications (Thông báo)
```sql
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    sender_id INT NOT NULL,
    target_type ENUM('all', 'students', 'teachers', 'class', 'department') NOT NULL,
    target_id INT,
    is_urgent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### 15. Bảng Course Materials (Tài liệu môn học)
```sql
CREATE TABLE course_materials (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course_section_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(10),
    file_size INT,
    uploaded_by INT NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_section_id) REFERENCES course_sections(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE
);
```

### 16. Bảng Exam Schedules (Lịch thi)
```sql
CREATE TABLE exam_schedules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course_section_id INT NOT NULL,
    exam_type ENUM('midterm', 'final', 'makeup') NOT NULL,
    exam_date DATETIME NOT NULL,
    duration INT NOT NULL,
    room VARCHAR(20),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_section_id) REFERENCES course_sections(id) ON DELETE CASCADE
);
```

## Ràng buộc và Quy tắc Nghiệp vụ

### Ràng buộc Khóa ngoại
- Mỗi sinh viên phải thuộc về một lớp và một user account
- Mỗi giảng viên phải có user account và thuộc về một khoa
- Môn học phải thuộc về một khoa
- Lớp học phần phải có giảng viên và môn học
- Điểm số chỉ tồn tại khi có đăng ký học phần

### Ràng buộc Dữ liệu
- Điểm số: 0-10 (DECIMAL 4,2)
- Tín chỉ: > 0
- Học kỳ: 1-8
- Trạng thái người dùng: active/inactive
- Vai trò: admin/student/teacher

### Ràng buộc Duy nhất
- Mã sinh viên, mã giảng viên, mã môn học phải duy nhất
- Email người dùng phải duy nhất
- Một sinh viên chỉ đăng ký một lần cho mỗi lớp học phần

### Trigger và Stored Procedures (Khuyến nghị)
```sql
-- Tự động tính điểm tổng kết
DELIMITER //
CREATE TRIGGER calculate_total_score 
BEFORE UPDATE ON grades
FOR EACH ROW
BEGIN
    IF NEW.midterm_score IS NOT NULL AND NEW.final_score IS NOT NULL THEN
        SET NEW.total_score = (NEW.midterm_score * 0.4) + (NEW.final_score * 0.6);
        
        -- Tính điểm chữ
        IF NEW.total_score >= 8.5 THEN SET NEW.letter_grade = 'A', NEW.grade_points = 4.0;
        ELSEIF NEW.total_score >= 7.0 THEN SET NEW.letter_grade = 'B', NEW.grade_points = 3.0;
        ELSEIF NEW.total_score >= 5.5 THEN SET NEW.letter_grade = 'C', NEW.grade_points = 2.0;
        ELSEIF NEW.total_score >= 4.0 THEN SET NEW.letter_grade = 'D', NEW.grade_points = 1.0;
        ELSE SET NEW.letter_grade = 'F', NEW.grade_points = 0.0;
        END IF;
    END IF;
END//
DELIMITER ;

-- Lưu lịch sử chỉnh sửa điểm
DELIMITER //
CREATE TRIGGER grade_history_trigger
AFTER UPDATE ON grades
FOR EACH ROW
BEGIN
    INSERT INTO grade_history (
        grade_id, old_midterm_score, old_final_score, old_total_score,
        new_midterm_score, new_final_score, new_total_score, modified_by
    ) VALUES (
        NEW.id, OLD.midterm_score, OLD.final_score, OLD.total_score,
        NEW.midterm_score, NEW.final_score, NEW.total_score, NEW.updated_by
    );
END//
DELIMITER ;
```

## Indexes để Tối ưu Hiệu suất
```sql
-- Indexes cho tìm kiếm thường xuyên
CREATE INDEX idx_students_class ON students(class_id);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_enrollments_section ON enrollments(course_section_id);
CREATE INDEX idx_grades_enrollment ON grades(enrollment_id);
CREATE INDEX idx_notifications_target ON notifications(target_type, target_id);
CREATE INDEX idx_course_sections_teacher ON course_sections(teacher_id);
CREATE INDEX idx_course_sections_subject ON course_sections(subject_id);
```