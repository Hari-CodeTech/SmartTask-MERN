import apiClient from './client';

export const taskApi = {
  list: (params = {}) => apiClient.get('/tasks', { params }).then((res) => res.data),
  getById: (id) => apiClient.get(`/tasks/${id}`).then((res) => res.data),
  create: (projectId, payload) =>
    (projectId
      ? apiClient.post(`/projects/${projectId}/tasks`, payload)
      : apiClient.post('/tasks', payload)
    ).then((res) => res.data),
  update: (id, payload) => apiClient.patch(`/tasks/${id}`, payload).then((res) => res.data),
  updateStatus: (id, status) =>
    apiClient.patch(`/tasks/${id}/status`, { status }).then((res) => res.data),
  remove: (id) => apiClient.delete(`/tasks/${id}`).then((res) => res.data),
};
