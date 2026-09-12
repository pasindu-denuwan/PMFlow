import api from './client';

export const reportsApi = {
  getProgress: async (projectId?: string) => {
    const res = await api.get('/reports/progress', {
      params: projectId ? { projectId } : undefined,
    });
    return res.data.progressData;
  },

  getTaskCompletion: async (projectId?: string) => {
    const res = await api.get('/reports/task-completion', {
      params: projectId ? { projectId } : undefined,
    });
    return res.data;
  },

  getTeamWorkload: async () => {
    const res = await api.get('/reports/team-workload');
    return res.data.workload;
  },

  getRisksIssues: async () => {
    const res = await api.get('/reports/risks-issues');
    return res.data;
  },
};
