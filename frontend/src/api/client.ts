import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8000/api', // FastAPI Backend
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepts every outgoing request and auto-injects our secure JWT
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
