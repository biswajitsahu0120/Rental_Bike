import { create } from 'zustand';
import type { Booking, CreateBookingRequest } from '../types';
import { bookingApi } from '../api/booking.api';

interface BookingState {
  bookings: Booking[];
  currentBooking: Booking | null;
  isLoading: boolean;
  error: string | null;
  createBooking: (data: CreateBookingRequest) => Promise<void>;
  fetchMyBookings: () => Promise<void>;
  fetchUserBookings: () => Promise<void>;
  fetchAllBookings: () => Promise<void>;
  fetchBookingById: (id: string) => Promise<void>;
  cancelBooking: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  bookings: [],
  currentBooking: null,
  isLoading: false,
  error: null,

  createBooking: async (data: CreateBookingRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingApi.create(data);
      if (response.success && response.data) {
        set({ currentBooking: response.data, isLoading: false });
      }
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to create booking',
        isLoading: false,
      });
      throw error;
    }
  },

  fetchMyBookings: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingApi.getMyBookings();
      if (response.success && response.data) {
        set({ bookings: response.data, isLoading: false });
      }
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to fetch bookings',
        isLoading: false,
      });
    }
  },

  fetchUserBookings: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingApi.getMyBookings();
      if (response.success && response.data) {
        set({ bookings: response.data, isLoading: false });
      }
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to fetch bookings',
        isLoading: false,
      });
    }
  },

  fetchAllBookings: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingApi.getAll();
      if (response.success && response.data) {
        set({ bookings: response.data, isLoading: false });
      }
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to fetch all bookings',
        isLoading: false,
      });
    }
  },

  fetchBookingById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingApi.getById(id);
      if (response.success && response.data) {
        set({ currentBooking: response.data, isLoading: false });
      }
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to fetch booking',
        isLoading: false,
      });
    }
  },

  cancelBooking: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingApi.cancel(id);
      if (response.success) {
        // Refresh bookings after cancellation
        const bookingsResponse = await bookingApi.getMyBookings();
        if (bookingsResponse.success && bookingsResponse.data) {
          set({ bookings: bookingsResponse.data, isLoading: false });
        }
      }
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to cancel booking',
        isLoading: false,
      });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

