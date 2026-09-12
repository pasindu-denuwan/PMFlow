import api from './client';
import { Task, Comment } from '../types';

export interface TaskFilters {
  projectId?: string;
  status?: string;
  assigneeId?: string;
  priority?: string;
}

export const tasksApi = {
  getAll: async (filters?: TaskFilters) => {
    const res = await api.get<{ tasks: Task[] }>('/tasks', { params: filters });
    return res.data.tasks;
  },

  getById: async (id: string) => {
    const res = await api.get<{ task: Task }>(`/tasks/${id}`);
    return res.data.task;
  },

  create: async (data: Partial<Task>) => {
    const res = await api.post<{ task: Task }>('/tasks', data);
    return res.data.task;
  },

  update: async (id: string, data: Partial<Task>) => {
    const res = await api.put<{ task: Task }>(`/tasks/${id}`, data);
    return res.data.task;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/tasks/${id}`);
    return res.data;
  },

  addComment: async (taskId: string, content: string) => {
    const res = await api.post<{ comment: Comment }>(`/tasks/${taskId}/comments`, { content });
    return res.data.comment;
  },
};
