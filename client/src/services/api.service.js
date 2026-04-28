import axios from 'axios';
import { getIdToken } from './firebase.service';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Request interceptor — attach Firebase token
api.interceptors.request.use(async (config) => {
  try {
    const token = await getIdToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (e) {
    // No token available
  }
  return config;
}, (error) => Promise.reject(error));

// Response interceptor — normalize errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// Auth
export const authAPI = {
  sync: (data) => api.post('/auth/sync', data),
  setRole: (data) => api.put('/auth/role', data),
};

// Users
export const userAPI = {
  getMe: () => api.get('/users/me'),
  updateMe: (data) => api.put('/users/me', data),
  getLaborers: (params) => api.get('/users/laborers', { params }),
  getById: (id) => api.get(`/users/${id}`),
};

// Jobs
export const jobAPI = {
  getAll: (params) => api.get('/jobs', { params }),
  getMyJobs: () => api.get('/jobs/my'),
  getById: (id) => api.get(`/jobs/${id}`),
  create: (data) => api.post('/jobs', data),
  apply: (id, data) => api.post(`/jobs/${id}/apply`, data),
  updateApplication: (jobId, appId, data) => api.put(`/jobs/${jobId}/applications/${appId}`, data),
  updateStatus: (id, status) => api.put(`/jobs/${id}/status`, { status }),
};

// Attendance
export const attendanceAPI = {
  mark: (data) => api.post('/attendance', data),
  getJobAttendance: (jobId, params) => api.get(`/attendance/job/${jobId}`, { params }),
  getMyAttendance: () => api.get('/attendance/my'),
};

// Crops
export const cropAPI = {
  getPrices: () => api.get('/crops/prices'),
  recommend: (data) => api.post('/crops/recommend', data),
};

export default api;
