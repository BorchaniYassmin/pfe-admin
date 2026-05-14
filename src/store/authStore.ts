import { create } from 'zustand';
import { AdminUser } from '../types';

interface AuthState {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (admin: AdminUser, token: string) => void;
  logout: () => void;
}

const storedToken = localStorage.getItem('admin_token');

export const useAuthStore = create<AuthState>((set) => ({
  admin: null,
  token: storedToken,
  isAuthenticated: !!storedToken,

  login: (admin: AdminUser, token: string) => {
    localStorage.setItem('admin_token', token);
    set({ admin, token, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('admin_token');
    set({ admin: null, token: null, isAuthenticated: false });
  },
}));
