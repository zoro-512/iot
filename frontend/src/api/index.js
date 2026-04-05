import axios from 'axios';

// Create base instance
const api = axios.create({
  baseURL: '/api' // Proxied by Vite to localhost:5000 in dev
});

// Request interceptor to attach JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Auth APIs
export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.patch('/auth/me', data)
};

// Device APIs (Sensor data, history, control)
export const deviceApi = {
  getData: () => api.get('/device/data'),
  getHistory: (variable = 'temperature', range = 1) => 
    api.get(`/device/history?variable=${variable}&range=${range}`),
  controlRelay: (value) => 
    api.post('/device/control', { action: 'relay', value })
};

// Users APIs (Admin only)
export const usersApi = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.patch(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
};

export default api;
