import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Nav, Tab, Badge } from 'react-bootstrap';
import { studentsAPI, teachersAPI, departmentsAPI, subjectsAPI, courseSectionsAPI, gradesAPI, classesAPI, majorsAPI } from '../services/api';
import StudentForm from './StudentForm';

const AdminDashboard: React.FC = () => {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [grades, setGrades] = useState([]);
  const [classes, setClasses] = useState([]);
  const [majors, setMajors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [studentsRes, teachersRes, departmentsRes, subjectsRes, coursesRes, gradesRes, classesRes, majorsRes] = await Promise.all([
        studentsAPI.getAll(),
        teachersAPI.getAll(),
        departmentsAPI.getAll(),
        subjectsAPI.getAll(),
        courseSectionsAPI.getAll(),
        gradesAPI.getAll(),
        classesAPI.getAll(),
        majorsAPI.getAll()
      ]);
      setStudents(studentsRes.data);
      setTeachers(teachersRes.data);
      setDepartments(departmentsRes.data);
      setSubjects(subjectsRes.data);
      setCourses(coursesRes.data);
      setGrades(gradesRes.data);
      setClasses(classesRes.data);
      setMajors(majorsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleDelete = async (type: string, id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa?')) {
      try {
        if (type === 'student') await studentsAPI.delete(id);
        if (type === 'teacher') await teachersAPI.delete(id);
        if (type === 'department') await departmentsAPI.delete(id);
        if (type === 'subject') await subjectsAPI.delete(id);
        if (type === 'course') await courseSectionsAPI.delete(id);
        if (type === 'class') await classesAPI.delete(id);
        if (type === 'major') await majorsAPI.delete(id);
        loadData();
        alert('Xóa thành công!');
      } catch (error) {
        alert('Lỗi khi xóa!');
      }
    }
  };

  const handleSave = async (type: string, data: any) => {
    try {
      let payload = { ...data };
      
      // Xử lý dữ liệu cho từng loại
      if (type === 'student') {
        payload = {
          student_code: data.student_code,
          full_name: data.full_name,
          phone: data.phone,
          address: data.address,
          class_assigned: data.class_assigned ? parseInt(data.class_assigned) : null,
          status: 'active'
        };
      } else if (type === 'teacher') {
        payload = {
          teacher_code: data.teacher_code,
          full_name: data.full_name,
          phone: data.phone,
          department: data.department || null,
          position: data.position,
          degree: data.degree
        };
      } else if (type === 'department') {
        payload = {
          name: data.name,
          code: data.code,
          description: data.description || ''
        };
        console.log('Department payload being sent:', payload);
      } else if (type === 'subject') {
        payload = {
          ...data,
          department: parseInt(data.department)
        };
      } else if (type === 'course') {
        payload = {
          subject: parseInt(data.subject),
          teacher: parseInt(data.teacher),
          section_code: data.section_code,
          semester: data.semester,
          academic_year: data.academic_year,
          max_students: parseInt(data.max_students),
          room: data.room,
          schedule: data.schedule
        };
      } else if (type === 'class') {
        payload = {
          name: data.name,
          code: data.code,
          major: parseInt(data.major),
          academic_year: data.academic_year
        };
      } else if (type === 'major') {
        payload = {
          name: data.name,
          code: data.code,
          department: parseInt(data.department),
          description: data.description
        };
      }
      
      if (selectedItem) {
        // Update
        if (type === 'student') await studentsAPI.update(selectedItem.id, payload);
        if (type === 'teacher') await teachersAPI.update(selectedItem.id, payload);
        if (type === 'department') await departmentsAPI.update(selectedItem.id, payload);
        if (type === 'subject') await subjectsAPI.update(selectedItem.id, payload);
        if (type === 'course') await courseSectionsAPI.update(selectedItem.id, payload);
        if (type === 'class') await classesAPI.update(selectedItem.id, payload);
        if (type === 'major') await majorsAPI.update(selectedItem.id, payload);
      } else {
        // Create
        if (type === 'student') await studentsAPI.create(payload);
        if (type === 'teacher') await teachersAPI.create(payload);
        if (type === 'department') await departmentsAPI.create(payload);
        if (type === 'subject') await subjectsAPI.create(payload);
        if (type === 'course') await courseSectionsAPI.create(payload);
        if (type === 'class') await classesAPI.create(payload);
        if (type === 'major') await majorsAPI.create(payload);
      }
      setShowModal(false);
      setSelectedItem(null);
      loadData();
      alert('Lưu thành công!');
    } catch (error: any) {
      console.error('Full error object:', error);
      console.error('Error response:', error.response);
      console.error('Error response data:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Error message:', error.message);
      
      let errorMessage = 'Lỗi không xác định';
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else {
          errorMessage = JSON.stringify(error.response.data);
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      alert(`Lỗi khi lưu: ${errorMessage}`);
    }
  };

  const openModal = (type: string, item: any = null) => {
    setModalType(type);
    setSelectedItem(item);
    setShowModal(true);
  };

  const openStudentForm = (student: any = null) => {
    setSelectedStudent(student);
    setShowStudentForm(true);
  };

  const handleStudentSave = async (data: any) => {
    try {
      console.log('Sending student data:', data);
      if (selectedStudent) {
        await studentsAPI.update(selectedStudent.id, data);
      } else {
        await studentsAPI.create(data);
      }
      setShowStudentForm(false);
      setSelectedStudent(null);
      loadData();
      alert('Lưu thành công!');
    } catch (error: any) {
      console.error('Student save error:', error);
      console.error('Error response:', error.response?.data);
      const errorMsg = error.response?.data?.detail || 
                      error.response?.data?.message || 
                      JSON.stringify(error.response?.data) || 
                      error.message;
      alert(`Lỗi: ${errorMsg}`);
    }
  };

  const exportReport = () => {
    const reportData = [
      ['Loại', 'Số lượng'],
      ['Sinh viên', students.length],
      ['Giảng viên', teachers.length],
      ['Khoa', departments.length],
      ['Môn học', subjects.length],
      ['Lớp học phần', courses.length]
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([reportData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bao_cao_tong_quan.csv';
    a.click();
  };

  const renderDashboard = () => (
    <>
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center bg-primary text-white">
            <Card.Body>
              <Card.Title>Sinh viên</Card.Title>
              <h2>{students.length}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center bg-success text-white">
            <Card.Body>
              <Card.Title>Giảng viên</Card.Title>
              <h2>{teachers.length}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center bg-info text-white">
            <Card.Body>
              <Card.Title>Khoa</Card.Title>
              <h2>{departments.length}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center bg-warning text-white">
            <Card.Body>
              <Card.Title>Môn học</Card.Title>
              <h2>{subjects.length}</h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={12}>
          <Card>
            <Card.Header>
              <h5>Lớp học phần đang mở</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover size="sm">
                <thead>
                  <tr>
                    <th>Mã lớp</th>
                    <th>Môn học</th>
                    <th>SV đăng ký</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.filter((c: any) => c.status === 'open').slice(0, 5).map((course: any) => (
                    <tr key={course.id}>
                      <td>{course.section_code}</td>
                      <td>{course.subject_name}</td>
                      <td>{course.enrolled_count}/{course.max_students}</td>
                      <td><Badge bg="success">Mở</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderStudentManagement = () => (
    <>
      <Row className="mb-3">
        <Col>
          <Button variant="primary" onClick={() => openStudentForm()}>
            <i className="fas fa-plus me-2"></i>Thêm sinh viên
          </Button>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5>Danh sách sinh viên ({students.length})</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Mã SV</th>
                    <th>Họ tên</th>
                    <th>Giới tính</th>
                    <th>SĐT</th>
                    <th>Lớp</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student: any) => (
                    <tr key={student.id}>
                      <td><strong>{student.student_code}</strong></td>
                      <td>{student.full_name}</td>
                      <td>
                        {student.gender === 'male' ? 'Nam' : 
                         student.gender === 'female' ? 'Nữ' : 
                         student.gender === 'other' ? 'Khác' : '-'}
                      </td>
                      <td>{student.phone || '-'}</td>
                      <td>{student.class_name || 'Chưa phân lớp'}</td>
                      <td>
                        <Badge bg={
                          student.status === 'active' ? 'success' : 
                          student.status === 'suspended' ? 'warning' : 
                          student.status === 'graduated' ? 'info' : 'secondary'
                        }>
                          {student.status === 'active' ? 'Đang học' :
                           student.status === 'suspended' ? 'Tạm ngừng' :
                           student.status === 'graduated' ? 'Đã tốt nghiệp' : student.status}
                        </Badge>
                      </td>
                      <td>
                        <Button 
                          size="sm" 
                          variant="outline-primary" 
                          className="me-2" 
                          onClick={() => openStudentForm(student)}
                        >
                          Sửa
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline-danger" 
                          onClick={() => handleDelete('student', student.id)}
                        >
                          Xóa
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center text-muted py-4">
                        Chưa có sinh viên nào
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderTeacherManagement = () => (
    <>
      <Row className="mb-3">
        <Col>
          <Button onClick={() => openModal('teacher')}>Thêm giảng viên</Button>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5>Quản lý giảng viên</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Mã GV</th>
                    <th>Họ tên</th>
                    <th>Khoa</th>
                    <th>Chức vụ</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((teacher: any) => (
                    <tr key={teacher.id}>
                      <td><strong>{teacher.teacher_code}</strong></td>
                      <td>{teacher.full_name}</td>
                      <td>{teacher.department_name}</td>
                      <td>{teacher.position}</td>
                      <td>
                        <Button size="sm" className="me-2" onClick={() => openModal('teacher', teacher)}>Sửa</Button>
                        <Button size="sm" variant="danger" onClick={() => handleDelete('teacher', teacher.id)}>Xóa</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderDepartmentManagement = () => (
    <>
      <Row className="mb-3">
        <Col>
          <Button onClick={() => openModal('department')}>Thêm khoa</Button>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5>Danh mục khoa</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Mã khoa</th>
                    <th>Tên khoa</th>
                    <th>Mô tả</th>
                    <th>Ngày tạo</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((dept: any) => (
                    <tr key={dept.id}>
                      <td>{dept.code}</td>
                      <td>{dept.name}</td>
                      <td>{dept.description}</td>
                      <td>{new Date(dept.created_at).toLocaleDateString()}</td>
                      <td>
                        <Button size="sm" className="me-2" onClick={() => openModal('department', dept)}>Sửa</Button>
                        <Button size="sm" variant="danger" onClick={() => handleDelete('department', dept.id)}>Xóa</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderMajorManagement = () => (
    <>
      <Row className="mb-3">
        <Col>
          <Button onClick={() => openModal('major')}>Thêm ngành</Button>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5>Danh mục ngành</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Mã ngành</th>
                    <th>Tên ngành</th>
                    <th>Khoa</th>
                    <th>Mô tả</th>
                    <th>Ngày tạo</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {majors.map((major: any) => (
                    <tr key={major.id}>
                      <td>{major.code}</td>
                      <td>{major.name}</td>
                      <td>{major.department_name}</td>
                      <td>{major.description}</td>
                      <td>{new Date(major.created_at).toLocaleDateString()}</td>
                      <td>
                        <Button size="sm" className="me-2" onClick={() => openModal('major', major)}>Sửa</Button>
                        <Button size="sm" variant="danger" onClick={() => handleDelete('major', major.id)}>Xóa</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderSubjectManagement = () => (
    <>
      <Row className="mb-3">
        <Col>
          <Button onClick={() => openModal('subject')}>Thêm môn học</Button>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5>Quản lý môn học</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Mã môn</th>
                    <th>Tên môn</th>
                    <th>Tín chỉ</th>
                    <th>Khoa</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((subject: any) => (
                    <tr key={subject.id}>
                      <td>{subject.code}</td>
                      <td>{subject.name}</td>
                      <td>{subject.credits}</td>
                      <td>{subject.department_name}</td>
                      <td>
                        <Button size="sm" className="me-2" onClick={() => openModal('subject', subject)}>Sửa</Button>
                        <Button size="sm" variant="danger" onClick={() => handleDelete('subject', subject.id)}>Xóa</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderCourseManagement = () => (
    <>
      <Row className="mb-3">
        <Col>
          <Button onClick={() => openModal('course')}>Tạo lớp học phần</Button>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5>Quản lý lớp học phần</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Mã lớp</th>
                    <th>Môn học</th>
                    <th>Giảng viên</th>
                    <th>Học kỳ</th>
                    <th>SV đăng ký</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course: any) => (
                    <tr key={course.id}>
                      <td>{course.section_code}</td>
                      <td>{course.subject_name}</td>
                      <td>{course.teacher_name}</td>
                      <td>{course.semester}</td>
                      <td>{course.enrolled_count}/{course.max_students}</td>
                      <td>
                        <Badge bg={course.status === 'open' ? 'success' : 'secondary'}>
                          {course.status}
                        </Badge>
                      </td>
                      <td>
                        <Button size="sm" className="me-2" onClick={() => openModal('course', course)}>Sửa</Button>
                        <Button size="sm" variant="danger" onClick={() => handleDelete('course', course.id)}>Xóa</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderClassManagement = () => (
    <>
      <Row className="mb-3">
        <Col>
          <Button onClick={() => openModal('class')}>Thêm lớp sinh viên</Button>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5>Danh mục lớp sinh viên</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Mã lớp</th>
                    <th>Tên lớp</th>
                    <th>Ngành</th>
                    <th>Năm học</th>
                    <th>Ngày tạo</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((cls: any) => (
                    <tr key={cls.id}>
                      <td>{cls.code}</td>
                      <td>{cls.name}</td>
                      <td>{cls.major_name}</td>
                      <td>{cls.academic_year}</td>
                      <td>{new Date(cls.created_at).toLocaleDateString()}</td>
                      <td>
                        <Button size="sm" className="me-2" onClick={() => openModal('class', cls)}>Sửa</Button>
                        <Button size="sm" variant="danger" onClick={() => handleDelete('class', cls.id)}>Xóa</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderReports = () => (
    <Row>
      <Col md={12}>
        <Card>
          <Card.Header>
            <h5>Báo cáo hệ thống</h5>
          </Card.Header>
          <Card.Body>
            <div className="mb-3">
              <Button className="me-2" onClick={exportReport}>Xuất báo cáo tổng quan</Button>
              <Button variant="outline-primary">Xuất báo cáo điểm</Button>
            </div>
            <div>
              <p><strong>Tổng số tài khoản:</strong> {students.length + teachers.length}</p>
              <p><strong>Tổng số lớp học phần:</strong> {courses.length}</p>
              <p><strong>Lớp đang mở:</strong> {courses.filter((c: any) => c.status === 'open').length}</p>
              <p><strong>Tổng số điểm đã nhập:</strong> {grades.length}</p>
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );

  const renderModal = () => (
    <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {selectedItem ? 'Chỉnh sửa' : 'Thêm mới'} {
            modalType === 'student' ? 'sinh viên' :
            modalType === 'teacher' ? 'giảng viên' :
            modalType === 'department' ? 'khoa' :
            modalType === 'subject' ? 'môn học' :
            modalType === 'course' ? 'lớp học phần' :
            modalType === 'class' ? 'lớp sinh viên' :
            modalType === 'major' ? 'ngành' : ''
          }
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.target as HTMLFormElement);
          const data: any = {};
          formData.forEach((value, key) => {
            data[key] = value;
          });
          handleSave(modalType, data);
        }}>
          {modalType === 'student' && (
            <>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Mã sinh viên</Form.Label>
                    <Form.Control name="student_code" defaultValue={selectedItem?.student_code} required />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Họ tên</Form.Label>
                    <Form.Control name="full_name" defaultValue={selectedItem?.full_name} required />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Số điện thoại</Form.Label>
                    <Form.Control name="phone" defaultValue={selectedItem?.phone} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Lớp</Form.Label>
                    <Form.Select name="class_assigned" defaultValue={selectedItem?.class_assigned}>
                      <option value="">Chọn lớp</option>
                      {classes.map((cls: any) => (
                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label>Địa chỉ</Form.Label>
                <Form.Control name="address" as="textarea" defaultValue={selectedItem?.address} />
              </Form.Group>
            </>
          )}

          {modalType === 'teacher' && (
            <>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Mã giảng viên</Form.Label>
                    <Form.Control name="teacher_code" defaultValue={selectedItem?.teacher_code} required />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Họ tên</Form.Label>
                    <Form.Control name="full_name" defaultValue={selectedItem?.full_name} required />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Số điện thoại</Form.Label>
                    <Form.Control name="phone" defaultValue={selectedItem?.phone} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Khoa</Form.Label>
                    <Form.Select name="department" defaultValue={selectedItem?.department_id}>
                      <option value="">Chọn khoa</option>
                      {departments.map((dept: any) => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Chức vụ</Form.Label>
                    <Form.Control name="position" defaultValue={selectedItem?.position} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Học vị</Form.Label>
                    <Form.Control name="degree" defaultValue={selectedItem?.degree} />
                  </Form.Group>
                </Col>
              </Row>
            </>
          )}

          {modalType === 'department' && (
            <>
              <Form.Group className="mb-3">
                <Form.Label>Mã khoa</Form.Label>
                <Form.Control name="code" defaultValue={selectedItem?.code} required />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Tên khoa</Form.Label>
                <Form.Control name="name" defaultValue={selectedItem?.name} required />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Mô tả</Form.Label>
                <Form.Control name="description" as="textarea" defaultValue={selectedItem?.description} />
              </Form.Group>
            </>
          )}
          
          {modalType === 'subject' && (
            <>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Mã môn</Form.Label>
                    <Form.Control name="code" defaultValue={selectedItem?.code} required />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Tên môn</Form.Label>
                    <Form.Control name="name" defaultValue={selectedItem?.name} required />
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label>Tín chỉ</Form.Label>
                <Form.Control name="credits" type="number" defaultValue={selectedItem?.credits} required />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Khoa</Form.Label>
                <Form.Select name="department" defaultValue={selectedItem?.department_id} required>
                  <option value="">Chọn khoa</option>
                  {departments.map((dept: any) => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Mô tả</Form.Label>
                <Form.Control name="description" as="textarea" defaultValue={selectedItem?.description} />
              </Form.Group>
            </>
          )}

          {modalType === 'course' && (
            <>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Môn học</Form.Label>
                    <Form.Select name="subject" defaultValue={selectedItem?.subject_id} required>
                      <option value="">Chọn môn học</option>
                      {subjects.map((subject: any) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.code} - {subject.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Mã lớp học phần</Form.Label>
                    <Form.Control name="section_code" defaultValue={selectedItem?.section_code} required />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Học kỳ</Form.Label>
                    <Form.Select name="semester" defaultValue={selectedItem?.semester} required>
                      <option value="1">Học kỳ 1</option>
                      <option value="2">Học kỳ 2</option>
                      <option value="3">Học kỳ hè</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Năm học</Form.Label>
                    <Form.Control name="academic_year" defaultValue={selectedItem?.academic_year || "2024-2025"} required />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Sĩ số tối đa</Form.Label>
                    <Form.Control name="max_students" type="number" defaultValue={selectedItem?.max_students || 50} required />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Phòng học</Form.Label>
                    <Form.Control name="room" defaultValue={selectedItem?.room} />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Lịch học</Form.Label>
                    <Form.Control name="schedule" defaultValue={selectedItem?.schedule} placeholder="VD: Thứ 2, 7:00-9:00" />
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label>Giảng viên</Form.Label>
                <Form.Select name="teacher" defaultValue={selectedItem?.teacher_id} required>
                  <option value="">Chọn giảng viên</option>
                  {teachers.map((teacher: any) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.teacher_code} - {teacher.full_name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </>
          )}

          {modalType === 'class' && (
            <>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Mã lớp</Form.Label>
                    <Form.Control name="code" defaultValue={selectedItem?.code} required />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Tên lớp</Form.Label>
                    <Form.Control name="name" defaultValue={selectedItem?.name} required />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Ngành</Form.Label>
                    <Form.Select name="major" defaultValue={selectedItem?.major_id} required>
                      <option value="">Chọn ngành</option>
                      {majors.map((major: any) => (
                        <option key={major.id} value={major.id}>{major.name}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Năm học</Form.Label>
                    <Form.Control name="academic_year" defaultValue={selectedItem?.academic_year || "2024-2025"} required />
                  </Form.Group>
                </Col>
              </Row>
            </>
          )}

          {modalType === 'major' && (
            <>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Mã ngành</Form.Label>
                    <Form.Control name="code" defaultValue={selectedItem?.code} required />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Tên ngành</Form.Label>
                    <Form.Control name="name" defaultValue={selectedItem?.name} required />
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label>Khoa</Form.Label>
                <Form.Select name="department" defaultValue={selectedItem?.department_id} required>
                  <option value="">Chọn khoa</option>
                  {departments.map((dept: any) => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Mô tả</Form.Label>
                <Form.Control name="description" as="textarea" defaultValue={selectedItem?.description} />
              </Form.Group>
            </>
          )}

          <div className="text-end">
            <Button variant="secondary" className="me-2" onClick={() => setShowModal(false)}>
              Hủy
            </Button>
            <Button type="submit">Lưu</Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );

  return (
    <Container fluid>
      <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k || 'dashboard')}>
        <Nav variant="tabs" className="mb-4">
          <Nav.Item>
            <Nav.Link eventKey="dashboard">Trang chính</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="students">Quản lý SV</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="teachers">Quản lý GV</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="departments">Danh mục khoa</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="majors">Ngành</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="subjects">Môn học</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="courses">Lớp học phần</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="classes">Lớp sinh viên</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="reports">Thống kê</Nav.Link>
          </Nav.Item>
        </Nav>

        <Tab.Content>
          <Tab.Pane eventKey="dashboard">{renderDashboard()}</Tab.Pane>
          <Tab.Pane eventKey="students">{renderStudentManagement()}</Tab.Pane>
          <Tab.Pane eventKey="teachers">{renderTeacherManagement()}</Tab.Pane>
          <Tab.Pane eventKey="departments">{renderDepartmentManagement()}</Tab.Pane>
          <Tab.Pane eventKey="majors">{renderMajorManagement()}</Tab.Pane>
          <Tab.Pane eventKey="subjects">{renderSubjectManagement()}</Tab.Pane>
          <Tab.Pane eventKey="courses">{renderCourseManagement()}</Tab.Pane>
          <Tab.Pane eventKey="classes">{renderClassManagement()}</Tab.Pane>
          <Tab.Pane eventKey="reports">{renderReports()}</Tab.Pane>
        </Tab.Content>
      </Tab.Container>

      {renderModal()}
      
      <StudentForm
        show={showStudentForm}
        onHide={() => {
          setShowStudentForm(false);
          setSelectedStudent(null);
        }}
        onSave={handleStudentSave}
        student={selectedStudent}
        classes={classes}
      />
    </Container>
  );
};

export default AdminDashboard;