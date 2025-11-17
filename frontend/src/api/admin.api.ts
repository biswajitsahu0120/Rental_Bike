import api from './axios.config';
import type { DashboardStats, ApiResponse } from '../types';

export const adminApi = {
  getStats: async () => {
    const response = await api.get<ApiResponse<{ stats: DashboardStats; recentBookings: any[] }>>('/admin/stats');
    return response.data;
  },

  getRevenue: async (period: string = 'month') => {
    const response = await api.get<ApiResponse<any>>('/admin/revenue', { params: { period } });
    return response.data;
  },
};

