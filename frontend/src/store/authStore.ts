import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, LoginRequest, RegisterRequest } from '../types';
import { authApi } from '../api/auth.api';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  getCurrentUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isLoading: false,
      error: null,

      login: async (data: LoginRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.login(data);
          if (response.success && response.data) {
            set({
              user: response.data.user,
              accessToken: response.data.accessToken,
              isLoading: false,
            });
            localStorage.setItem('accessToken', response.data.accessToken);
          }
        } catch (error: any) {
          set({
            error: error.response?.data?.error || 'Login failed',
            isLoading: false,
          });
          throw error;
        }
      },

      register: async (data: RegisterRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.register(data);
          if (response.success && response.data) {
            set({
              user: response.data.user,
              accessToken: response.data.accessToken,
              isLoading: false,
            });
            localStorage.setItem('accessToken', response.data.accessToken);
          }
        } catch (error: any) {
          set({
            error: error.response?.data?.error || 'Registration failed',
            isLoading: false,
          });
          throw error;
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          set({ user: null, accessToken: null });
          localStorage.removeItem('accessToken');
        }
      },

      getCurrentUser: async () => {
        set({ isLoading: true });
        try {
          const response = await authApi.getCurrentUser();
          if (response.success && response.data) {
            set({ user: response.data, isLoading: false });
          }
        } catch (error) {
          set({ user: null, accessToken: null, isLoading: false });
          localStorage.removeItem('accessToken');
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, accessToken: state.accessToken }),
    }
  )
);

