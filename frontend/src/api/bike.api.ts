import api from './axios.config';
import type { Bike, CreateBikeRequest, ApiResponse } from '../types';

export const bikeApi = {
  getAll: async (params?: { status?: string; category?: string; search?: string }) => {
    const response = await api.get<ApiResponse<Bike[]>>('/bikes', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<ApiResponse<Bike>>(`/bikes/${id}`);
    return response.data;
  },

  search: async (query: string) => {
    const response = await api.get<ApiResponse<Bike[]>>(`/bikes/search`, { params: { q: query } });
    return response.data;
  },

  create: async (data: CreateBikeRequest) => {
    const response = await api.post<ApiResponse<Bike>>('/bikes', data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreateBikeRequest>) => {
    const response = await api.put<ApiResponse<Bike>>(`/bikes/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete<ApiResponse<Bike>>(`/bikes/${id}`);
    return response.data;
  },
};

