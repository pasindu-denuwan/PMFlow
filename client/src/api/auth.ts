import api from './client';
import { User } from '../types';

export interface LoginResponse {
  message: string;
  token: string;
  user: User;
}

export const authApi = {
  login: async (credentials: { email: string; password: string }) => {
    const res = await api.post<LoginResponse>('/auth/login', credentials);
    return res.data;
  },

  register: async (data: { name: string; email: string; password: string; role?: string }) => {
    const res = await api.post<LoginResponse>('/auth/register', data);
    return res.data;
  },

  getCurrentUser: async () => {
    const res = await api.get<{ user: User }>('/auth/me');
    return res.data.user;
  },

  logout: async () => {
    const res = await api.post('/auth/logout');
    return res.data;
  },
};
