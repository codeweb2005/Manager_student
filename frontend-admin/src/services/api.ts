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

// Students API
export const studentsAPI = {
  getAll: () => api.get('/students/'),
  getById: (id: number) => api.get(`/students/${id}/`),
  create: (data: any) => api.post('/students/', data),
  update: (id: number, data: any) => api.put(`/students/${id}/`, data),
  delete: (id: number) => api.delete(`/students/${id}/`),
  getGrades: (id: number) => api.get(`/students/${id}/grades/`),
};

// Teachers API
export const teachersAPI = {
  getAll: () => api.get('/teachers/'),
  getById: (id: number) => api.get(`/teachers/${id}/`),
  create: (data: any) => api.post('/teachers/', data),
  update: (id: number, data: any) => api.put(`/teachers/${id}/`, data),
  delete: (id: number) => api.delete(`/teachers/${id}/`),
  getCourses: (id: number) => api.get(`/teachers/${id}/courses/`),
};



// Departments API
export const departmentsAPI = {
  getAll: () => api.get('/departments/'),
  create: (data: any) => api.post('/departments/', data),
  update: (id: number, data: any) => api.put(`/departments/${id}/`, data),
  delete: (id: number) => api.delete(`/departments/${id}/`),
};

// Course Sections API
export const courseSectionsAPI = {
  getAll: () => api.get('/course-sections/'),
  create: (data: any) => api.post('/course-sections/', data),
  update: (id: number, data: any) => api.put(`/course-sections/${id}/`, data),
  delete: (id: number) => api.delete(`/course-sections/${id}/`),
};

// Classes API
export const classesAPI = {
  getAll: () => api.get('/classes/'),
  create: (data: any) => api.post('/classes/', data),
  update: (id: number, data: any) => api.put(`/classes/${id}/`, data),
  delete: (id: number) => api.delete(`/classes/${id}/`),
};

// Majors API
export const majorsAPI = {
  getAll: () => api.get('/majors/'),
  create: (data: any) => api.post('/majors/', data),
  update: (id: number, data: any) => api.put(`/majors/${id}/`, data),
  delete: (id: number) => api.delete(`/majors/${id}/`),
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