import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username: string, password: string) => api.post('/auth/login/', { username, password }),
  logout: () => api.post('/auth/logout/'),
  verify: () => api.get('/auth/verify/'),
};

// Student-specific APIs
export const studentsAPI = {
  getProfile: () => api.get('/students/profile/'),
  updateProfile: (data: any) => api.put('/students/profile/', data),
  getGrades: () => api.get('/students/grades/'),
  getEnrollments: () => api.get('/students/enrollments/'),
};

// Course Sections API (for viewing available courses)
export const courseSectionsAPI = {
  getAll: () => api.get('/course-sections/'),
  getById: (id: number) => api.get(`/course-sections/${id}/`),
};

// Enrollments API
export const enrollmentsAPI = {
  getAll: () => api.get('/enrollments/'),
  create: (data: any) => api.post('/enrollments/', data),
  update: (id: number, data: any) => api.put(`/enrollments/${id}/`, data),
};

// Grades API
export const gradesAPI = {
  getAll: () => api.get('/grades/'),
  create: (data: any) => api.post('/grades/', data),
  update: (id: number, data: any) => api.put(`/grades/${id}/`, data),
};

// Notifications API
export const notificationsAPI = {
  getAll: () => api.get('/notifications/'),
  create: (data: any) => api.post('/notifications/', data),
};

// Subjects API
export const subjectsAPI = {
  getAll: () => api.get('/subjects/'),
  create: (data: any) => api.post('/subjects/', data),
  update: (id: number, data: any) => api.put(`/subjects/${id}/`, data),
  delete: (id: number) => api.delete(`/subjects/${id}/`),
};

export default api;