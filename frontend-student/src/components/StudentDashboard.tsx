import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Form, Modal, Nav, Tab, Alert } from 'react-bootstrap';
import { enrollmentsAPI, gradesAPI, notificationsAPI, courseSectionsAPI, studentsAPI } from '../services/api';

interface StudentDashboardProps {
  user: any;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ user }) => {
  const [enrollments, setEnrollments] = useState([]);
  const [grades, setGrades] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [studentInfo, setStudentInfo] = useState<any>({});

  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [enrollmentsRes, gradesRes, notificationsRes, coursesRes] = await Promise.all([
        studentsAPI.getEnrollments(),
        studentsAPI.getGrades(),
        notificationsAPI.getAll(),
        courseSectionsAPI.getAll()
      ]);
      setEnrollments(enrollmentsRes.data);
      setGrades(gradesRes.data);
      setNotifications(notificationsRes.data.filter((n: any) => 
        n.target_type === 'all' || n.target_type === 'students'
      ));
      setAvailableCourses(coursesRes.data.filter((course: any) => course.status === 'open'));
      
      // Get student profile
      try {
        const profileRes = await studentsAPI.getProfile();
        setStudentInfo(profileRes.data);
      } catch (error) {
        // Fallback to user info if profile not found
        setStudentInfo({
          student_code: user?.username || '',
          full_name: user?.username || '',
          email: user?.email || ''
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const calculateGPA = (): number => {
    if (grades.length === 0) return 0;
    const total = grades.reduce((sum: number, grade: any) => sum + (grade.grade_points || 0), 0);
    return parseFloat((total / grades.length).toFixed(2));
  };

  const getAcademicRanking = (): string => {
    const gpa = calculateGPA();
    if (gpa >= 3.6) return 'Xuất sắc';
    if (gpa >= 3.2) return 'Giỏi';
    if (gpa >= 2.5) return 'Khá';
    if (gpa >= 2.0) return 'Trung bình';
    return 'Yếu';
  };

  const enrollCourse = async (courseId: number) => {
    try {
      await enrollmentsAPI.create({
        course_section: courseId
      });
      alert('Đăng ký thành công!');
      loadData();
    } catch (error: any) {
      alert(`Lỗi đăng ký: ${error.response?.data?.error || 'Có thể đã đăng ký hoặc lớp đã đầy'}`);
    }
  };

  const dropCourse = async (enrollmentId: number) => {
    if (window.confirm('Bạn có chắc muốn hủy đăng ký?')) {
      try {
        await enrollmentsAPI.update(enrollmentId, { status: 'dropped' });
        alert('Hủy đăng ký thành công!');
        loadData();
      } catch (error) {
        alert('Lỗi hủy đăng ký');
      }
    }
  };





  const renderDashboard = () => (
    <>
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Môn đã đăng ký</Card.Title>
              <h2>{enrollments.filter((e: any) => e.status === 'enrolled').length}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Môn hoàn thành</Card.Title>
              <h2>{grades.length}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>GPA</Card.Title>
              <h2>{calculateGPA()}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Thông báo mới</Card.Title>
              <h2>{notifications.length}</h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={8}>
          <Card className="mb-4">
            <Card.Header>
              <h5>Lịch học tuần này</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Môn học</th>
                    <th>Lịch học</th>
                    <th>Phòng</th>
                    <th>Giảng viên</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.filter((e: any) => e.status === 'enrolled').slice(0, 5).map((enrollment: any) => (
                    <tr key={enrollment.id}>
                      <td>{enrollment.course_name}</td>
                      <td>{enrollment.course_section?.schedule || 'Chưa có lịch'}</td>
                      <td>{enrollment.course_section?.room || 'TBA'}</td>
                      <td>{enrollment.course_section?.teacher_name || 'TBA'}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h5>Lịch thi sắp tới</h5>
            </Card.Header>
            <Card.Body>
              <Alert variant="info">
                Chưa có lịch thi được công bố
              </Alert>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card>
            <Card.Header>
              <h5>Thông báo mới nhất</h5>
            </Card.Header>
            <Card.Body>
              {notifications.slice(0, 5).map((notification: any) => (
                <div key={notification.id} className="mb-3 p-2 border-bottom">
                  <h6 className="mb-1">{notification.title}</h6>
                  <p className="small text-muted mb-1">{notification.content}</p>
                  <small className="text-muted">
                    {new Date(notification.created_at).toLocaleDateString()}
                  </small>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderProfile = () => (
    <Row>
      <Col md={8}>
        <Card>
          <Card.Header>
            <h5>Thông tin cá nhân</h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <p><strong>Mã sinh viên:</strong> {studentInfo.student_code}</p>
                <p><strong>Họ tên:</strong> {studentInfo.full_name}</p>
                <p><strong>Email:</strong> {studentInfo.email}</p>
              </Col>
              <Col md={6}>
                <p><strong>Số điện thoại:</strong> {studentInfo.phone}</p>
                <p><strong>Địa chỉ:</strong> {studentInfo.address}</p>
                <p><strong>Trạng thái:</strong> <Badge bg="success">Đang học</Badge></p>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );

  const renderEnrollment = () => (
    <>
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Header>
              <h5>Danh sách môn học mở trong kỳ</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Mã lớp</th>
                    <th>Môn học</th>
                    <th>Tín chỉ</th>
                    <th>Giảng viên</th>
                    <th>Lịch học</th>
                    <th>Còn lại</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {availableCourses.map((course: any) => {
                    const isEnrolled = enrollments.some((e: any) => 
                      e.course_section_id === course.id && e.status === 'enrolled'
                    );
                    return (
                      <tr key={course.id}>
                        <td>{course.section_code}</td>
                        <td>{course.subject_name}</td>
                        <td>{course.subject?.credits || 3}</td>
                        <td>{course.teacher_name}</td>
                        <td>{course.schedule}</td>
                        <td>{course.max_students - (course.enrolled_count || 0)}</td>
                        <td>
                          {isEnrolled ? (
                            <Badge bg="success">Đã đăng ký</Badge>
                          ) : (
                            <Button size="sm" onClick={() => enrollCourse(course.id)}>
                              Đăng ký
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5>Môn học đã đăng ký</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Môn học</th>
                    <th>Lịch học</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((enrollment: any) => (
                    <tr key={enrollment.id}>
                      <td>{enrollment.course_name}</td>
                      <td>{enrollment.course_section?.schedule}</td>
                      <td>
                        <Badge bg={enrollment.status === 'enrolled' ? 'success' : 'secondary'}>
                          {enrollment.status}
                        </Badge>
                      </td>
                      <td>
                        {enrollment.status === 'enrolled' && (
                          <Button size="sm" variant="outline-danger" onClick={() => dropCourse(enrollment.id)}>
                            Hủy đăng ký
                          </Button>
                        )}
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



  const renderGrades = () => (
    <Row>
      <Col md={8}>
        <Card>
          <Card.Header>
            <h5>Bảng điểm & kết quả học tập</h5>
          </Card.Header>
          <Card.Body>
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>Môn học</th>
                  <th>Tín chỉ</th>
                  <th>Điểm GK</th>
                  <th>Điểm CK</th>
                  <th>Điểm tổng</th>
                  <th>Điểm chữ</th>
                  <th>Điểm 4</th>
                </tr>
              </thead>
              <tbody>
                {grades.map((grade: any) => (
                  <tr key={grade.id}>
                    <td>{grade.subject_name}</td>
                    <td>3</td>
                    <td>{grade.midterm_score || '-'}</td>
                    <td>{grade.final_score || '-'}</td>
                    <td>{grade.total_score || '-'}</td>
                    <td>
                      <Badge bg={grade.letter_grade === 'F' ? 'danger' : 'success'}>
                        {grade.letter_grade || '-'}
                      </Badge>
                    </td>
                    <td>{grade.grade_points || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <div className="mt-3">
              <strong>GPA tích lũy: {calculateGPA()}</strong>
            </div>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card>
          <Card.Header>
            <h5>Thống kê học tập</h5>
          </Card.Header>
          <Card.Body>
            <div className="mb-3">
              <p>Tổng tín chỉ đã học: <strong>{grades.length * 3}</strong></p>
              <p>Tổng tín chỉ tích lũy: <strong>{grades.length * 3}</strong></p>
              <p>Xếp loại: <strong>{getAcademicRanking()}</strong></p>
            </div>
            <div className="progress mb-2">
              <div className="progress-bar" style={{width: `${(calculateGPA() / 4) * 100}%`}}>
                GPA: {calculateGPA()}/4.0
              </div>
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );

  const renderNotifications = () => (
    <Row>
      <Col>
        <Card>
          <Card.Header>
            <h5>Thông báo từ giảng viên & nhà trường</h5>
          </Card.Header>
          <Card.Body>
            {notifications.map((notification: any) => (
              <div key={notification.id} className="mb-3 p-3 border rounded">
                <div className="d-flex justify-content-between align-items-start">
                  <h6>{notification.title}</h6>
                  <small className="text-muted">
                    {new Date(notification.created_at).toLocaleDateString()}
                  </small>
                </div>
                <p className="mb-2">{notification.content}</p>
                <small className="text-muted">
                  Từ: {notification.sender_name} | 
                  {notification.is_urgent && <Badge bg="danger" className="ms-2">Khẩn cấp</Badge>}
                </small>
              </div>
            ))}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );

  return (
    <Container fluid>
      <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k || 'dashboard')}>
        <Nav variant="tabs" className="mb-4">
          <Nav.Item>
            <Nav.Link eventKey="dashboard">Trang chính</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="profile">Hồ sơ cá nhân</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="enrollment">Đăng ký học phần</Nav.Link>
          </Nav.Item>

          <Nav.Item>
            <Nav.Link eventKey="grades">Bảng điểm</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="notifications">Thông báo</Nav.Link>
          </Nav.Item>
        </Nav>

        <Tab.Content>
          <Tab.Pane eventKey="dashboard">{renderDashboard()}</Tab.Pane>
          <Tab.Pane eventKey="profile">{renderProfile()}</Tab.Pane>
          <Tab.Pane eventKey="enrollment">{renderEnrollment()}</Tab.Pane>

          <Tab.Pane eventKey="grades">{renderGrades()}</Tab.Pane>
          <Tab.Pane eventKey="notifications">{renderNotifications()}</Tab.Pane>
        </Tab.Content>
      </Tab.Container>


    </Container>
  );
};

export default StudentDashboard;