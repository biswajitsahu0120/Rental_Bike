import api from './axios.config';
import type { LoginRequest, RegisterRequest, User, ApiResponse } from '../types';

export const authApi = {
  register: async (data: RegisterRequest) => {
    const response = await api.post<ApiResponse<{ user: User; accessToken: string }>>('/auth/register', data);
    return response.data;
  },

  login: async (data: LoginRequest) => {
    const response = await api.post<ApiResponse<{ user: User; accessToken: string }>>('/auth/login', data);
    return response.data;
  },

  logout: async () => {
    const response = await api.post<ApiResponse<{ message: string }>>('/auth/logout');
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data;
  },

  refreshToken: async () => {
    const response = await api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh');
    return response.data;
  },
};

