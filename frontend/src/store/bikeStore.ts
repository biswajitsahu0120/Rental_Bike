import { create } from 'zustand';
import type { Bike } from '../types';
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
}));

