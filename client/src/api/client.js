import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: `${API_URL}/api`
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('zwm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const messageFromError = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong';
