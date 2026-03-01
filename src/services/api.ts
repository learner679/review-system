import axios from 'axios';
import { AuthResponse, ApiResponse, Merchant, Review } from '../types';

const API_URL = 'http://localhost:3001/api';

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

export const auth = {
  login: (data: any) => api.post<AuthResponse>('/auth/login', data),
  register: (data: any) => api.post<{ success: boolean; data: { userId: string; email: string } }>('/auth/register', data),
};

export const merchants = {
  getAll: (params?: { category?: string; search?: string; page?: number; limit?: number }) => 
    api.get<ApiResponse<Merchant[]>>('/merchants', { params }),
  getById: (id: string) => api.get<ApiResponse<Merchant>>(`/merchants/${id}`),
  create: (data: any) => api.post<ApiResponse<Merchant>>('/merchants', data),
};

export const reviews = {
  getByMerchantId: (merchantId: string, params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<Review[]>>(`/merchants/${merchantId}/reviews`, { params }),
  create: (data: { merchantId: string; rating: number; content: string; images?: string[] }) =>
    api.post<ApiResponse<Review>>('/reviews', data),
};

export default api;
