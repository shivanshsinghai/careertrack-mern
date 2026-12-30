import { api } from './api';

export const applicationService = {
  async list(params = {}) {
    const cleanParams = {};
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        cleanParams[key] = value;
      }
    }
    const { data } = await api.get('/applications', { params: cleanParams });
    return {
      applications: data.data.applications,
      meta: data.meta,
    };
  },

  async getById(id) {
    const { data } = await api.get(`/applications/${id}`);
    return data.data.application;
  },

  async create(payload) {
    const { data } = await api.post('/applications', payload);
    return data.data.application;
  },

  async update(id, payload) {
    const { data } = await api.patch(`/applications/${id}`, payload);
    return data.data.application;
  },

  async updateStatus(id, status) {
    const { data } = await api.patch(`/applications/${id}/status`, { status });
    return data.data.application;
  },

  async remove(id) {
    await api.delete(`/applications/${id}`);
  },

  async getDashboardStats() {
    const { data } = await api.get('/applications/stats/dashboard');
    return data.data;
  },

  async getSchedule() {
    const { data } = await api.get('/applications/stats/schedule');
    return data.data;
  },
};
