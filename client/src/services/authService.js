import api, { ensureCsrfToken } from './api';

export const authService = {
  async initCsrf() {
    return ensureCsrfToken();
  },

  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },

  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },

  async logout() {
    const { data } = await api.post('/auth/logout');
    return data;
  },

  async me() {
    const { data } = await api.get('/auth/me');
    return data;
  },
};
