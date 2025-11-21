import api from './axios.config';
import type { Booking, CreateBookingRequest, ApiResponse } from '../types';

export const bookingApi = {
  create: async (data: CreateBookingRequest) => {
    const response = await api.post<ApiResponse<Booking>>('/bookings', data);
    return response.data;
  },

  getMyBookings: async () => {
    const response = await api.get<ApiResponse<Booking[]>>('/bookings/my');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<ApiResponse<Booking>>(`/bookings/${id}`);
    return response.data;
  },

  cancel: async (id: string) => {
    const response = await api.patch<ApiResponse<Booking>>(`/bookings/${id}/cancel`);
    return response.data;
  },

  cancelBooking: async (id: string) => {
    const response = await api.patch<ApiResponse<Booking>>(`/bookings/${id}/cancel`);
    return response.data;
  },

  adminCancelBooking: async (id: string) => {
    const response = await api.patch<ApiResponse<Booking>>(`/bookings/admin/${id}/cancel`);
    return response.data;
  },

  getAll: async (params?: { status?: string; startDate?: string; endDate?: string }) => {
    const response = await api.get<ApiResponse<Booking[]>>('/bookings/all', { params });
    return response.data;
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch<ApiResponse<Booking>>(`/bookings/${id}/status`, { status });
    return response.data;
  },

  updateBookingStatus: async (id: string, status: string) => {
    const response = await api.patch<ApiResponse<Booking>>(`/bookings/${id}/status`, { status });
    return response.data;
  },

  getByDate: async (date: string) => {
    const response = await api.get<ApiResponse<Booking[]>>(`/bookings/date/${date}`);
    return response.data;
  },

  getReport: async (startDate: string, endDate: string) => {
    const response = await api.get<ApiResponse<any>>('/bookings/report', {
      params: { start: startDate, end: endDate },
    });
    return response.data;
  },

  // ⭐ NEW: Extend rental
  extendBooking: async (id: string, endDate: string) => {
    const response = await api.patch<ApiResponse<Booking>>(`/bookings/${id}/extend`, {
      endDate
    });
    return response.data;
  },

};
