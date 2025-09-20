import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Badge, Nav, Tab } from 'react-bootstrap';
import { courseSectionsAPI, enrollmentsAPI, gradesAPI, notificationsAPI } from '../services/api';

const TeacherDashboard: React.FC = () => {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [grades, setGrades] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [courseStudents, setCourseStudents] = useState([]);
  const [teacherInfo, setTeacherInfo] = useState<any>({});
  const [activeTab, setActiveTab] = useState('courses');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [coursesRes, enrollmentsRes, gradesRes, notificationsRes] = await Promise.all([
        courseSectionsAPI.getAll(),
        enrollmentsAPI.getAll(),
        gradesAPI.getAll(),
        notificationsAPI.getAll()
      ]);
      setCourses(coursesRes.data);
      setEnrollments(enrollmentsRes.data);
      setGrades(gradesRes.data);
      setNotifications(notificationsRes.data);
      
      // Mock teacher info
      setTeacherInfo({
        id: 1,
        teacher_code: 'GV001',
        full_name: 'TS. Nguyễn Văn B',
        email: 'teacher@example.com',
        phone: '0987654321',
        department: 'Khoa Công nghệ Thông tin',
        position: 'Giảng viên chính',
        degree: 'Tiến sĩ'
      });
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const viewCourseDetails = (course: any) => {
    setSelectedCourse(course);
    const students = enrollments.filter((e: any) => e.course_section === course.id);
    setCourseStudents(students);
    setShowDetailModal(true);
  };

  const handleGradeUpdate = async (enrollmentId: number, midterm: string, final: string) => {
    try {
      const gradeData = {
        enrollment: enrollmentId,
        midterm_score: midterm ? parseFloat(midterm) : null,
        final_score: final ? parseFloat(final) : null,
        updated_by: 1 // Mock teacher ID
      };
      
      console.log('Grade data being sent:', gradeData);
      
      const existingGrade = grades.find((g: any) => g.enrollment === enrollmentId);
      if (existingGrade) {
        await gradesAPI.update((existingGrade as any).id, gradeData);
      } else {
        await gradesAPI.create(gradeData);
      }
      
      loadData();
      alert('Cập nhật điểm thành công!');
    } catch (error: any) {
      console.error('Grade update error:', error);
      console.error('Error response:', error.response?.data);
      alert(`Lỗi khi cập nhật điểm: ${error.response?.data?.detail || error.message}`);
    }
  };

  const handleSendNotification = async (data: any) => {
    try {
      const payload = {
        title: data.title,
        content: data.content,
        sender: 1, // Mock teacher ID
        target_type: data.target_type,
        target_id: data.target_id ? parseInt(data.target_id) : null,
        is_urgent: data.is_urgent === 'true'
      };
      
      await notificationsAPI.create(payload);
      setShowNotificationModal(false);
      loadData();
      alert('Gửi thông báo thành công!');
    } catch (error) {
      alert('Lỗi khi gửi thông báo!');
    }
  };

  return (
    <Container fluid>      
      <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k || 'courses')}>
        <Nav variant="tabs" className="mb-4">
          <Nav.Item>
            <Nav.Link eventKey="courses">Quản lý lớp học phần</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="profile">Hồ sơ cá nhân</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="notifications">Thông báo</Nav.Link>
          </Nav.Item>
        </Nav>

        <Tab.Content>
          <Tab.Pane eventKey="courses">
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
                      <td>{course.semester}</td>
                      <td>{course.enrolled_count}/{course.max_students}</td>
                      <td>
                        <Badge bg={course.status === 'open' ? 'success' : 'secondary'}>
                          {course.status}
                        </Badge>
                      </td>
                      <td>
                        <Button size="sm" onClick={() => viewCourseDetails(course)}>
                          Xem chi tiết
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              </Card.Body>
            </Card>
          </Tab.Pane>

          <Tab.Pane eventKey="profile">
            <Row>
              <Col md={8}>
                <Card>
                  <Card.Header>
                    <h5>Thông tin cá nhân</h5>
                  </Card.Header>
                  <Card.Body>
                    <Row>
                      <Col md={6}>
                        <p><strong>Mã giảng viên:</strong> {teacherInfo.teacher_code}</p>
                        <p><strong>Họ tên:</strong> {teacherInfo.full_name}</p>
                        <p><strong>Email:</strong> {teacherInfo.email}</p>
                        <p><strong>Số điện thoại:</strong> {teacherInfo.phone}</p>
                      </Col>
                      <Col md={6}>
                        <p><strong>Khoa:</strong> {teacherInfo.department}</p>
                        <p><strong>Chức vụ:</strong> {teacherInfo.position}</p>
                        <p><strong>Học vị:</strong> {teacherInfo.degree}</p>
                        <p><strong>Trạng thái:</strong> <Badge bg="success">Đang công tác</Badge></p>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Tab.Pane>

          <Tab.Pane eventKey="notifications">
            <Row className="mb-3">
              <Col>
                <Button onClick={() => setShowNotificationModal(true)}>Gửi thông báo mới</Button>
              </Col>
            </Row>
            <Card>
              <Card.Header>
                <h5>Thông báo đã gửi</h5>
              </Card.Header>
              <Card.Body>
                <Table striped bordered hover>
                  <thead>
                    <tr>
                      <th>Tiêu đề</th>
                      <th>Nội dung</th>
                      <th>Đối tượng</th>
                      <th>Ngày gửi</th>
                      <th>Khẩn cấp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notifications.map((notification: any) => (
                      <tr key={notification.id}>
                        <td>{notification.title}</td>
                        <td>{notification.content.substring(0, 50)}...</td>
                        <td>{notification.target_type}</td>
                        <td>{new Date(notification.created_at).toLocaleDateString()}</td>
                        <td>
                          {notification.is_urgent && <Badge bg="danger">Khẩn cấp</Badge>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Tab.Pane>
        </Tab.Content>
      </Tab.Container>

      {/* Modal chi tiết lớp học phần */}
      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            Chi tiết lớp học phần: {selectedCourse?.section_code} - {selectedCourse?.subject_name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Mã SV</th>
                <th>Họ tên</th>
                <th>Điểm giữa kỳ</th>
                <th>Điểm cuối kỳ</th>
                <th>Điểm tổng</th>
                <th>Điểm chữ</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {courseStudents.map((enrollment: any) => {
                const grade = grades.find((g: any) => g.enrollment === enrollment.id) as any;
                return (
                  <tr key={enrollment.id}>
                    <td>{enrollment.student_code}</td>
                    <td>{enrollment.student_name}</td>
                    <td>
                      <Form.Control
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        defaultValue={grade?.midterm_score || ''}
                        id={`midterm-${enrollment.id}`}
                        size="sm"
                      />
                    </td>
                    <td>
                      <Form.Control
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        defaultValue={grade?.final_score || ''}
                        id={`final-${enrollment.id}`}
                        size="sm"
                      />
                    </td>
                    <td>{grade?.total_score || '-'}</td>
                    <td>{grade?.letter_grade || '-'}</td>
                    <td>
                      <Button
                        size="sm"
                        onClick={() => {
                          const midterm = (document.getElementById(`midterm-${enrollment.id}`) as HTMLInputElement)?.value;
                          const final = (document.getElementById(`final-${enrollment.id}`) as HTMLInputElement)?.value;
                          handleGradeUpdate(enrollment.id, midterm, final);
                        }}
                      >
                        Lưu điểm
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Modal.Body>
      </Modal>

      {/* Modal gửi thông báo */}
      <Modal show={showNotificationModal} onHide={() => setShowNotificationModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Gửi thông báo mới</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target as HTMLFormElement);
            const data: any = {};
            formData.forEach((value, key) => {
              data[key] = value;
            });
            handleSendNotification(data);
          }}>
            <Form.Group className="mb-3">
              <Form.Label>Tiêu đề</Form.Label>
              <Form.Control name="title" required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nội dung</Form.Label>
              <Form.Control name="content" as="textarea" rows={4} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Đối tượng</Form.Label>
              <Form.Select name="target_type" required>
                <option value="">Chọn đối tượng</option>
                <option value="all">Tất cả</option>
                <option value="students">Sinh viên</option>
                <option value="class">Lớp cụ thể</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                name="is_urgent"
                value="true"
                label="Thông báo khẩn cấp"
              />
            </Form.Group>
            <div className="text-end">
              <Button variant="secondary" className="me-2" onClick={() => setShowNotificationModal(false)}>
                Hủy
              </Button>
              <Button type="submit">Gửi thông báo</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default TeacherDashboard;