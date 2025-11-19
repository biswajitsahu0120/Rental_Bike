import { create } from 'zustand';
import type { Bike, CreateBikeRequest } from '../types';
import { bikeApi } from '../api/bike.api';

interface BikeState {
  bikes: Bike[];
  currentBike: Bike | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    status?: string;
    category?: string;
    search?: string;
  };
  fetchBikes: () => Promise<void>;
  fetchBikeById: (id: string) => Promise<void>;
  searchBikes: (query: string) => Promise<void>;
  setFilters: (filters: Partial<BikeState['filters']>) => void;
  clearFilters: () => void;
  createBike: (data: CreateBikeRequest) => Promise<Bike | void>;
  updateBike: (id: string, data: Partial<CreateBikeRequest>) => Promise<Bike | void>;
  deleteBike: (id: string) => Promise<void>;
}

export const useBikeStore = create<BikeState>((set, get) => ({
  bikes: [],
  currentBike: null,
  isLoading: false,
  error: null,
  filters: {},

  fetchBikes: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await bikeApi.getAll(get().filters);
      if (response.success && response.data) {
        set({ bikes: response.data, isLoading: false });
      } else {
        set({ error: response.error || 'Failed to fetch bikes', isLoading: false });
      }
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to fetch bikes',
        isLoading: false,
      });
    }
  },

  fetchBikeById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await bikeApi.getById(id);
      if (response.success && response.data) {
        set({ currentBike: response.data, isLoading: false });
      } else {
        set({ error: response.error || 'Failed to fetch bike', isLoading: false });
      }
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to fetch bike',
        isLoading: false,
      });
    }
  },

  searchBikes: async (query: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await bikeApi.search(query);
      if (response.success && response.data) {
        set({ bikes: response.data, isLoading: false });
      } else {
        set({ error: response.error || 'Search failed', isLoading: false });
      }
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Search failed',
        isLoading: false,
      });
    }
  },

  setFilters: (filters) => {
    set((state) => ({ filters: { ...state.filters, ...filters } }));
    get().fetchBikes();
  },

  clearFilters: () => {
    set({ filters: {} });
    get().fetchBikes();
  },

  createBike: async (data: CreateBikeRequest) => {
    set({ isLoading: true, error: null });
    try {
      // Basic client-side validation mirroring backend (prevent 0 values)
      if (data.hourlyRent <= 0 || data.dailyRent <= 0 || data.weeklyRent <= 0 || data.monthlyRent <= 0) {
        throw new Error('Rent values must be greater than 0');
      }
      if (!data.registrationDate) {
        throw new Error('Registration date is required');
      }
      const response = await bikeApi.create(data);
      if (response.success && response.data) {
        // Optimistically prepend new bike
        set((state) => ({ bikes: [response.data!, ...state.bikes], isLoading: false }));
        return response.data;
      }
      throw new Error(response.error || 'Failed to create bike');
    } catch (error: any) {
      set({ error: error.response?.data?.error || error.message || 'Failed to create bike', isLoading: false });
      throw error;
    }
  },

  updateBike: async (id: string, data: Partial<CreateBikeRequest>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await bikeApi.update(id, data);
      if (response.success && response.data) {
        set((state) => ({
          bikes: state.bikes.map((b) => (b.id === id ? response.data! : b)),
          isLoading: false,
        }));
        return response.data;
      }
      throw new Error(response.error || 'Failed to update bike');
    } catch (error: any) {
      set({ error: error.response?.data?.error || error.message || 'Failed to update bike', isLoading: false });
      throw error;
    }
  },

  deleteBike: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await bikeApi.delete(id);
      if (response.success) {
        set((state) => ({ bikes: state.bikes.filter((b) => b.id !== id), isLoading: false }));
      } else {
        throw new Error(response.error || 'Failed to delete bike');
      }
    } catch (error: any) {
      set({ error: error.response?.data?.error || error.message || 'Failed to delete bike', isLoading: false });
      throw error;
    }
  },
}));
