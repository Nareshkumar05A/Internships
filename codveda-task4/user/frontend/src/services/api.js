import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Important for cookies
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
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

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle errors globally
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;

      switch (status) {
        case 401:
          // Unauthorized - clear storage and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          break;

        case 403:
          // Forbidden - show access denied message
          console.error('Access denied:', data.message);
          break;

        case 404:
          // Not found
          console.error('Resource not found:', data.message);
          break;

        case 409:
          // Conflict (duplicate data)
          console.error('Conflict:', data.message);
          break;

        case 429:
          // Rate limit exceeded
          console.error('Rate limit exceeded:', data.message);
          break;

        case 500:
          // Server error
          console.error('Server error:', data.message);
          break;

        default:
          console.error('API Error:', data.message);
      }

      // Return the error for component-level handling
      return Promise.reject({
        message: data.message || 'An error occurred',
        status,
        data: data.data
      });
    } else if (error.request) {
      // Request was made but no response received
      console.error('Network error:', error.message);
      return Promise.reject({
        message: 'Network error. Please check your connection.'
      });
    } else {
      // Something else happened
      console.error('Error:', error.message);
      return Promise.reject({
        message: 'An unexpected error occurred'
      });
    }
  }
);

// Auth API calls
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/profile', userData)
};

// Protected API calls
export const protectedAPI = {
  getUserData: () => api.get('/protected/user'),
  getAdminData: () => api.get('/protected/admin'),
  getModeratorData: () => api.get('/protected/moderator'),
  getAllUsers: () => api.get('/protected/users'),
  updateUserRole: (userId, role) => api.put(`/protected/users/${userId}/role`, { role }),
  getStats: () => api.get('/protected/stats')
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;