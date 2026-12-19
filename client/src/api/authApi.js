import apiClient from './client';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload).then((res) => res.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((res) => res.data),
  logout: () => apiClient.post('/auth/logout').then((res) => res.data),
  getMe: () => apiClient.get('/auth/me').then((res) => res.data),
  updateMe: (payload) => apiClient.patch('/auth/me', payload).then((res) => res.data),
};
