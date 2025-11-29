import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => {
    const formData = new URLSearchParams();
    formData.append('username', data.email);
    formData.append('password', data.password);
    return api.post('/api/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  },
  getMe: () => api.get('/api/auth/me'),
};

// Workouts API
export const workoutsAPI = {
  getAll: () => api.get('/api/workouts'),
  getOne: (id) => api.get(`/api/workouts/${id}`),
  create: (data) => api.post('/api/workouts', data),
  update: (id, data) => api.put(`/api/workouts/${id}`, data),
  delete: (id) => api.delete(`/api/workouts/${id}`),
  getStats: () => api.get('/api/workouts/stats'),
};

// Attendance API
export const attendanceAPI = {
  getHistory: () => api.get('/api/attendance'),
  getTodayStatus: () => api.get('/api/attendance/today'),
  punchIn: () => api.post('/api/attendance/punch-in'),
  punchOut: () => api.post('/api/attendance/punch-out'),
};

// Plans API
export const plansAPI = {
  getAll: (startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    return api.get(`/api/plans?${params.toString()}`);
  },
  getOne: (id) => api.get(`/api/plans/${id}`),
  create: (data) => api.post('/api/plans', data),
  update: (id, data) => api.put(`/api/plans/${id}`, data),
  delete: (id) => api.delete(`/api/plans/${id}`),
  complete: (id) => api.patch(`/api/plans/${id}/complete`),
};

// Admin API
export const adminAPI = {
  getUsers: () => api.get('/api/admin/users'),
  getStats: () => api.get('/api/admin/stats'),
  deleteUser: (id) => api.delete(`/api/admin/users/${id}`),
  toggleAdmin: (id) => api.patch(`/api/admin/users/${id}/toggle-admin`),
};

export default api;
