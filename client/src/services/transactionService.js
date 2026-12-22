import api from './api';

export const transactionService = {
  async list(params = {}) {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        cleanParams[key] = value;
      }
    });
    const { data } = await api.get('/transactions', { params: cleanParams });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/transactions/${id}`);
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/transactions', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/transactions/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/transactions/${id}`);
    return data;
  },
};
