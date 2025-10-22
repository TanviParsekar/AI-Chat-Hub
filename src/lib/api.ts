import axios from 'axios';
import type { Model, Plugin, ChatRequest, ChatResponse } from '@/types';

// Update this URL to your deployed backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Models API
export const modelsApi = {
  getAll: () => api.get<Model[]>('/models'),
  getById: (id: string) => api.get<Model>(`/models/${id}`),
  create: (model: Omit<Model, '_id'>) => api.post<Model>('/models', model),
  update: (id: string, model: Partial<Model>) => api.put<Model>(`/models/${id}`, model),
  delete: (id: string) => api.delete(`/models/${id}`),
};

// Plugins API
export const pluginsApi = {
  getAll: () => api.get<Plugin[]>('/plugins'),
  getById: (id: string) => api.get<Plugin>(`/plugins/${id}`),
  create: (plugin: Omit<Plugin, '_id'>) => api.post<Plugin>('/plugins', plugin),
  update: (id: string, plugin: Partial<Plugin>) => api.put<Plugin>(`/plugins/${id}`, plugin),
  delete: (id: string) => api.delete(`/plugins/${id}`),
};

// Chat API
export const chatApi = {
  sendMessage: (request: ChatRequest) => api.post<ChatResponse>('/chat', request),
};

// Auth API
export const authApi = {
  register: (data: { name: string; email: string; password: string }) => 
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => 
    api.post('/auth/login', data),
  getMe: (token: string) => 
    api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
};
