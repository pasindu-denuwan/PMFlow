import api from './client';
import { User } from '../types';

export const usersApi = {
  getAll: async () => {
    const res = await api.get<{ users: (User & { assignedTasks: any[]; memberships: any[] })[] }>('/users');
    return res.data.users;
  },

  getById: async (id: string) => {
    const res = await api.get<{ user: User }>(`/users/${id}`);
    return res.data.user;
  },

  update: async (id: string, data: Partial<User>) => {
    const res = await api.put<{ user: User }>(`/users/${id}`, data);
    return res.data.user;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  },
};
