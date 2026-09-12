import api from './client';
import { Issue } from '../types';

export const issuesApi = {
  getAll: async (projectId?: string) => {
    const res = await api.get<{ issues: Issue[] }>('/issues', {
      params: projectId ? { projectId } : undefined,
    });
    return res.data.issues;
  },

  create: async (data: Partial<Issue>) => {
    const res = await api.post<{ issue: Issue }>('/issues', data);
    return res.data.issue;
  },

  update: async (id: string, data: Partial<Issue>) => {
    const res = await api.put<{ issue: Issue }>(`/issues/${id}`, data);
    return res.data.issue;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/issues/${id}`);
    return res.data;
  },
};
