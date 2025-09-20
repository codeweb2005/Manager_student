import React, { useState } from 'react';
import { Container, Navbar, Nav, Button } from 'react-bootstrap';
import AdminDashboard from './components/AdminDashboard';
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const [currentRole, setCurrentRole] = useState<'admin' | 'student' | 'teacher'>('admin');

  const renderDashboard = () => {
    switch (currentRole) {
      case 'admin':
        return <AdminDashboard />;
      case 'student':
        return <StudentDashboard />;
      case 'teacher':
        return <TeacherDashboard />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="App">
      <Navbar bg="dark" variant="dark" expand="lg">
        <Container>
          <Navbar.Brand>Hệ thống Quản lý Sinh viên SGU</Navbar.Brand>
          <Nav className="me-auto">
            <Button 
              variant={currentRole === 'admin' ? 'primary' : 'outline-light'} 
              className="me-2"
              onClick={() => setCurrentRole('admin')}
            >
              Admin
            </Button>
            <Button 
              variant={currentRole === 'student' ? 'primary' : 'outline-light'} 
              className="me-2"
              onClick={() => setCurrentRole('student')}
            >
              Sinh viên
            </Button>
            <Button 
              variant={currentRole === 'teacher' ? 'primary' : 'outline-light'}
              onClick={() => setCurrentRole('teacher')}
            >
              Giảng viên
            </Button>
          </Nav>
        </Container>
      </Navbar>

      <Container fluid className="mt-4">
        <h2 className="mb-4">
          Dashboard {currentRole === 'admin' ? 'Admin' : currentRole === 'student' ? 'Sinh viên' : 'Giảng viên'}
        </h2>
        {renderDashboard()}
      </Container>
    </div>
  );
}

export default App;