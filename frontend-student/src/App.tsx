import React, { useState, useEffect } from 'react';
import { Container, Navbar, Button } from 'react-bootstrap';
import StudentDashboard from './components/StudentDashboard';
import Login from './components/Login';
import { authAPI } from './services/api';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authAPI.verify()
        .then((response) => {
          setIsAuthenticated(true);
          setUser(response.data.user);
        })
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogin = async (username: string, password: string) => {
    try {
      const response = await authAPI.login(username, password);
      if (response.data.user.role !== 'student') {
        setLoginError('Chỉ sinh viên mới có thể đăng nhập vào hệ thống này');
        return;
      }
      localStorage.setItem('token', response.data.token);
      setIsAuthenticated(true);
      setUser(response.data.user);
      setLoginError('');
    } catch (error: any) {
      setLoginError(error.response?.data?.error || 'Lỗi đăng nhập');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setUser(null);
    setLoginError('');
  };

  if (loading) {
    return <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} error={loginError} />;
  }

  return (
    <div className="App">
      <Navbar bg="dark" variant="dark" expand="lg">
        <Container>
          <Navbar.Brand>Hệ thống Quản lý SGU - Sinh viên</Navbar.Brand>
          <div className="d-flex align-items-center">
            {user && (
              <span className="text-light me-3">
                Xin chào, {user.username}
              </span>
            )}
            <Button variant="outline-light" onClick={handleLogout}>
              Đăng xuất
            </Button>
          </div>
        </Container>
      </Navbar>

      <Container fluid className="mt-4">
        <StudentDashboard user={user} />
      </Container>
    </div>
  );
}

export default App;