import api from './client';
import { Milestone } from '../types';

export const milestonesApi = {
  getAll: async (projectId?: string) => {
    const res = await api.get<{ milestones: Milestone[] }>('/milestones', {
      params: projectId ? { projectId } : undefined,
    });
    return res.data.milestones;
  },

  create: async (data: Partial<Milestone>) => {
    const res = await api.post<{ milestone: Milestone }>('/milestones', data);
    return res.data.milestone;
  },

  update: async (id: string, data: Partial<Milestone>) => {
    const res = await api.put<{ milestone: Milestone }>(`/milestones/${id}`, data);
    return res.data.milestone;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/milestones/${id}`);
    return res.data;
  },
};
