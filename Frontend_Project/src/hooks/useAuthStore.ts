import { create } from 'zustand';
import type { AuthResponse, LoginDTO } from '../types/api';
import http, { configureAuthTokenGetter } from '../services/http';

interface AuthState {
  token: string | null;
  role: 'Admin' | 'User' | null;
  userId: number | null;
  name?: string;
  email?: string;
  isAuthenticated: boolean;
  login: (dto: LoginDTO) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set: (partial: Partial<AuthState>) => void, get) => ({
  token: null,
  role: null,
  userId: null,
  name: undefined,
  email: undefined,
  isAuthenticated: false,
  async login(dto) {
    try {
  const res = await http.post<AuthResponse>('/Auth/login', dto);
      const data = res.data;
      set({
        token: data.token,
        role: data.role,
        userId: data.id,
        name: data.name,
        email: data.email,
        isAuthenticated: true
      });
  return true;
    } catch (e) {
      return false;
    }
  },
  logout() {
  set({ token: null, role: null, userId: null, isAuthenticated: false, name: undefined, email: undefined });
  }
}));

// Register token getter for http interceptor
configureAuthTokenGetter(() => useAuthStore.getState().token);
