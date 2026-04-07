import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8091',
  timeout: 30000,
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

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  sendOtp: (data) => api.post('/api/auth/send-otp', data),
  verifyOtp: (data) => api.post('/api/auth/verify-otp', data),
  forgotPassword: (email) => api.post(`/api/auth/forgot-password?email=${email}`),
  resetPassword: (token, newPassword) => 
    api.post(`/api/auth/reset-password?token=${token}&newPassword=${newPassword}`),
  logout: () => api.put('/api/user/logout'),
  getProfile: () => api.get('/api/user/profile'),
  updateProfile: (data) => api.put('/api/user/profile/update', data),
};

// Email API
export const emailAPI = {
  // Send emails
  sendEmails: (data) => api.post('/email/send', data),
  
  // Update email status
  updateEmailStatus: (data) => api.put('/email/update/status', data),
  
  // Generate and send Excel report
  generateExcel: () => api.get('/email/generate/excel'),
  
  // Add HR details
  addHrDetails: (data) => api.post('/email/add/hrDetails', data),
  
  // Quick send
  quickSend: (data) => api.post('/email/quick-send', data),
  
  // Send intent email
  sendIntentEmail: (data) => api.post('/email/send/intent-email', data),
  
  // Fetch all emails
  fetchAllEmails: () => api.get('/email/fetch/all'),
  
  // Fetch email by ID
  fetchEmailById: (id) => api.get(`/email/fetch/${id}`),
  
  // Delete email by ID
  deleteEmailById: (id) => api.delete(`/email/delete/${id}`),
};

// Registration API (alternative endpoints)
export const registrationAPI = {
  sendOtp: (data) => api.post('/send-otp', data),
  verifyOtp: (data) => api.post('/verify-otp', data),
};

// Email Status Constants
export const EMAIL_STATUS = {
  EMAIL_SENT: 'EMAIL_SENT',
  EMAIL_RECEIVED: 'EMAIL_RECEIVED',
  CONTACTED_ON_PHONE: 'CONTACTED_ON_PHONE',
  INTERVIEW_SCHEDULED: 'Interview_Scheduled',
  REJECTED: 'REJECTED',
  HIRED: 'HIRED',
};

// Email Status Display Names
export const EMAIL_STATUS_LABELS = {
  [EMAIL_STATUS.EMAIL_SENT]: 'Email Sent',
  [EMAIL_STATUS.EMAIL_RECEIVED]: 'Email Received',
  [EMAIL_STATUS.CONTACTED_ON_PHONE]: 'Contacted On Phone',
  [EMAIL_STATUS.INTERVIEW_SCHEDULED]: 'Interview Scheduled',
  [EMAIL_STATUS.REJECTED]: 'Rejected',
  [EMAIL_STATUS.HIRED]: 'Hired',
};

// Intent Categories API
export const intentCategoryAPI = {
  createCategory: (data) => api.post('/create/category', data),
  getAllCategories: () => api.get('/fetch/category/all'),
};

// Intent Codes API
export const intentCodeAPI = {
  createIntentCode: (data) => api.post('/create/intent-code', data),
  fetchIntentCode: (intentCode) => api.get(`/fetch/intentCode/${intentCode}`),
  getIntentsByCategory: (category) => api.get(`/fetch/intents/byCategoryCode/${category}`),
};

// Resume API
export const resumeAPI = {
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

// API Documentation Export
export const apiDocAPI = {
  exportExcel: () => api.get('/export-excel', {
    responseType: 'blob',
  }),
};

// Utility functions
export const getStatusColor = (status) => {
  switch (status) {
    case EMAIL_STATUS.EMAIL_SENT:
      return 'badge-primary';
    case EMAIL_STATUS.EMAIL_RECEIVED:
      return 'badge-success';
    case EMAIL_STATUS.CONTACTED_ON_PHONE:
      return 'badge-warning';
    case EMAIL_STATUS.INTERVIEW_SCHEDULED:
      return 'badge-warning';
    case EMAIL_STATUS.HIRED:
      return 'badge-success';
    case EMAIL_STATUS.REJECTED:
      return 'badge-danger';
    default:
      return 'badge-primary';
  }
};

export default api;