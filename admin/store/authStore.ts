import { create } from 'zustand';
import { authService, User } from '@/lib/auth';

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
  clearAuth: () => void; // For forced logout
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login(email, password);
      
      if (!response || !response.success || !response.data) {
        throw new Error('Invalid response from server');
      }
      
      set({
        user: response.data.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed. Please check your credentials.';
      set({
        error: errorMessage,
        isLoading: false,
        isAuthenticated: false,
        user: null,
      });
      throw error;
    }
  },

  logout: () => {
    // Clear from auth service (localStorage)
    authService.logout();
    // Clear from store
    set({ user: null, isAuthenticated: false, error: null });
  },

  clearAuth: () => {
    // Force clear everything (used by auto-logout)
    authService.logout();
    set({ user: null, isAuthenticated: false, error: null, isLoading: false });
  },

  checkAuth: () => {
    const user = authService.getUser();
    const isAuthenticated = authService.isAuthenticated();
    set({ user, isAuthenticated });
  },
}));

// Listen for auth-logout events from API interceptor
if (typeof window !== 'undefined') {
  window.addEventListener('auth-logout', () => {
    useAuthStore.getState().clearAuth();
  });
}

