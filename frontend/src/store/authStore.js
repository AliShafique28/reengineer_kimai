import { create } from 'zustand';
import api from '../api/axios';

/**
 * Auth Store using Zustand
 * Reengineered from: legacy PHP $kga['user'] global array and session cookies.
 * Modern: centralized client-side state with JWT persisted in localStorage.
 */
const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('kimai_user')) || null,
  token: localStorage.getItem('kimai_token') || null,
  loading: false,
  error: null,

  /**
   * Login action — POST /api/auth/login
   * Reengineered from: index.php?a=checklogin + cookie setting
   */
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('kimai_token', data.token);
      localStorage.setItem('kimai_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, loading: false });
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed';
      set({ loading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  /**
   * Register action — POST /api/auth/register
   */
  register: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      localStorage.setItem('kimai_token', data.token);
      localStorage.setItem('kimai_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, loading: false });
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed';
      set({ loading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  /**
   * Logout — clears local state and storage
   * Reengineered from: index.php?a=logout which cleared cookies
   */
  logout: () => {
    localStorage.removeItem('kimai_token');
    localStorage.removeItem('kimai_user');
    set({ user: null, token: null, error: null });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
