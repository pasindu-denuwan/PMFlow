import api from './client';
import { Project, Activity } from '../types';

export const projectsApi = {
  getAll: async () => {
    const res = await api.get<{ projects: Project[] }>('/projects');
    return res.data.projects;
  },

  getById: async (id: string) => {
    const res = await api.get<{ project: Project; activities: Activity[] }>(`/projects/${id}`);
    return res.data;
  },

  create: async (data: Partial<Project>) => {
    const res = await api.post<{ project: Project }>('/projects', data);
    return res.data.project;
  },

  update: async (id: string, data: Partial<Project>) => {
    const res = await api.put<{ project: Project }>(`/projects/${id}`, data);
    return res.data.project;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/projects/${id}`);
    return res.data;
  },

  addMember: async (projectId: string, userId: string, role?: string) => {
    const res = await api.post(`/projects/${projectId}/members`, { userId, role });
    return res.data;
  },

  removeMember: async (projectId: string, userId: string) => {
    const res = await api.delete(`/projects/${projectId}/members/${userId}`);
    return res.data;
  },
};
