import apiClient from './client';

export const projectApi = {
  list: (params = {}) => apiClient.get('/projects', { params }).then((res) => res.data),
  getById: (id) => apiClient.get(`/projects/${id}`).then((res) => res.data),
  create: (payload) => apiClient.post('/projects', payload).then((res) => res.data),
  update: (id, payload) => apiClient.patch(`/projects/${id}`, payload).then((res) => res.data),
  remove: (id) => apiClient.delete(`/projects/${id}`).then((res) => res.data),
};
