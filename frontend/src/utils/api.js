// API client

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response error handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Jobs API
export const jobsApi = {
  getAll: () => api.get('/jobs'),
  getById: (id) => api.get(`/jobs/${id}`),
  getAllAdmin: () => api.get('/jobs/all'),
  create: (data) => api.post('/jobs', data),
  update: (id, data) => api.put(`/jobs/${id}`, data),
  delete: (id) => api.delete(`/jobs/${id}`),
};

// Applications API
export const applicationsApi = {
  submit: (formData) => api.post('/applications', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getAll: () => api.get('/applications'),
  getById: (id) => api.get(`/applications/${id}`),
  updateStatus: (id, data) => api.put(`/applications/${id}/status`, data),
  checkStatus: (data) => api.post('/applications/check-status', data),
};

// Blog API
export const blogApi = {
  getAll: (params) => api.get('/blog', { params }),
  getBySlug: (slug) => api.get(`/blog/slug/${slug}`),
  getById: (id) => api.get(`/blog/${id}`),
  getAllAdmin: () => api.get('/blog/all'),
  create: (data) => api.post('/blog', data),
  update: (id, data) => api.put(`/blog/${id}`, data),
  delete: (id) => api.delete(`/blog/${id}`),
  getCategories: () => api.get('/blog/categories/all'),
  getPortfolio: () => api.get('/blog/portfolio/items'),
  getComments: (postId) => api.get(`/blog/${postId}/comments`),
  addComment: (postId, data) => api.post(`/blog/${postId}/comments`, data),
  getCommentsAll: () => api.get('/blog/comments/all'),
  approveComment: (id, isApproved) => api.put(`/blog/comments/${id}`, { isApproved }),
  deleteComment: (id) => api.delete(`/blog/comments/${id}`),
};

// Contact API
export const contactApi = {
  submit: (data) => api.post('/contact', data),
  getAll: () => api.get('/contact'),
  markAsRead: (id) => api.put(`/contact/${id}/read`),
  delete: (id) => api.delete(`/contact/${id}`),
};

// Auth API
export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  verify: () => api.get('/auth/verify'),
};

export default api;
