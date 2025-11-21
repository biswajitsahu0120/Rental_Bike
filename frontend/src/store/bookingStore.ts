import { create } from "zustand";
import type { Booking, CreateBookingRequest } from "../types";
import { bookingApi } from "../api/booking.api";

interface BookingState {
  bookings: Booking[];
  currentBooking: Booking | null;
  isLoading: boolean;
  error: string | null;

  // USER
  createBooking: (data: CreateBookingRequest) => Promise<void>;
  fetchMyBookings: () => Promise<void>;
  fetchBookingById: (id: string) => Promise<void>;
  cancelBooking: (id: string) => Promise<void>;

  // ADMIN
  fetchAllBookings: () => Promise<void>;
  fetchBookingsByDate: (date: string) => Promise<void>;

  clearError: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  bookings: [],
  currentBooking: null,
  isLoading: false,
  error: null,

  /* ---------------------------------------------------
   * CREATE BOOKING (CUSTOMER)
   * --------------------------------------------------- */
  createBooking: async (data: CreateBookingRequest) => {
    set({ isLoading: true, error: null });

    try {
      const response = await bookingApi.create(data);

      if (response.success && response.data) {
        set({
          currentBooking: response.data,
          isLoading: false,
        });
      } else {
        throw new Error("Booking failed");
      }
    } catch (err: any) {
      set({
        error: err.response?.data?.error || "Failed to create booking",
        isLoading: false,
      });
      throw err;
    }
  },

  /* ---------------------------------------------------
   * GET MY BOOKINGS (CUSTOMER)
   * --------------------------------------------------- */
  fetchMyBookings: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await bookingApi.getMyBookings();

      if (response.success && response.data) {
        set({
          bookings: response.data,
          isLoading: false,
        });
      }
    } catch (err: any) {
      set({
        error: err.response?.data?.error || "Failed to fetch bookings",
        isLoading: false,
      });
    }
  },

  /* ---------------------------------------------------
   * GET BOOKING BY ID
   * --------------------------------------------------- */
  fetchBookingById: async (id: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await bookingApi.getById(id);

      if (response.success && response.data) {
        set({
          currentBooking: response.data,
          isLoading: false,
        });
      }
    } catch (err: any) {
      set({
        error: err.response?.data?.error || "Failed to load booking",
        isLoading: false,
      });
    }
  },

  /* ---------------------------------------------------
   * CANCEL BOOKING (CUSTOMER)
   * --------------------------------------------------- */
  cancelBooking: async (id: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await bookingApi.cancel(id);

      if (response.success) {
        // Refresh list
        const updated = await bookingApi.getMyBookings();

        if (updated.success && updated.data) {
          set({ bookings: updated.data, isLoading: false });
        }
      }
    } catch (err: any) {
      set({
        error: err.response?.data?.error || "Failed to cancel booking",
        isLoading: false,
      });
      throw err;
    }
  },

  /* ---------------------------------------------------
   * ADMIN → GET ALL BOOKINGS
   * --------------------------------------------------- */
  fetchAllBookings: async () => {
    set({ isLoading: true, error: null });

    try {
      const res = await bookingApi.getAll();

      if (res.success && res.data) {
        set({
          bookings: res.data,
          isLoading: false,
        });
      }
    } catch (err: any) {
      set({
        error: err.response?.data?.error || "Failed to fetch all bookings",
        isLoading: false,
      });
    }
  },

  /* ---------------------------------------------------
   * ADMIN → GET BOOKINGS BY DATE
   * --------------------------------------------------- */
  fetchBookingsByDate: async (date: string) => {
    set({ isLoading: true, error: null });

    try {
      const res = await bookingApi.getByDate(date);

      if (res.success && res.data) {
        set({
          bookings: res.data,
          isLoading: false,
        });
      }
    } catch (err: any) {
      set({
        error: err.response?.data?.error || "Failed to fetch bookings by date",
        isLoading: false,
      });
    }
  },

  /* ---------------------------------------------------
   * CLEAR ERROR
   * --------------------------------------------------- */
  clearError: () => set({ error: null }),
}));
