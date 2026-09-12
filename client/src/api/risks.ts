import api from './client';
import { Risk } from '../types';

export const risksApi = {
  getAll: async (projectId?: string) => {
    const res = await api.get<{ risks: Risk[] }>('/risks', {
      params: projectId ? { projectId } : undefined,
    });
    return res.data.risks;
  },

  create: async (data: Partial<Risk>) => {
    const res = await api.post<{ risk: Risk }>('/risks', data);
    return res.data.risk;
  },

  update: async (id: string, data: Partial<Risk>) => {
    const res = await api.put<{ risk: Risk }>(`/risks/${id}`, data);
    return res.data.risk;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/risks/${id}`);
    return res.data;
  },
};
