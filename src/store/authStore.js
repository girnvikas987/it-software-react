import { create } from 'zustand';
import { authService } from '../services/authService';

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  loading: true,

  login: async (credentials) => {
    const { data } = await authService.login(credentials);
    sessionStorage.setItem('accessToken', data.data.accessToken);
    set({
      user: data.data,
      isAuthenticated: true,
      loading: false,
    });
    return data;
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch {
      // continue logout even if API fails
    }
    sessionStorage.removeItem('accessToken');
    set({ user: null, isAuthenticated: false, loading: false });
  },

  checkAuth: async () => {
    try {
      const token = sessionStorage.getItem('accessToken');
      if (!token) {
        set({ loading: false });
        return;
      }
      const { data } = await authService.getMe();
      set({ user: data.data, isAuthenticated: true, loading: false });
    } catch {
      sessionStorage.removeItem('accessToken');
      set({ user: null, isAuthenticated: false, loading: false });
    }
  },
}));

export default useAuthStore;
