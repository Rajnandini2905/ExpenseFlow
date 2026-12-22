import api from './api';

export const dashboardService = {
  async getSummary(month) {
    const params = month ? { month } : undefined;
    const { data } = await api.get('/dashboard/summary', { params });
    return data;
  },

  async getMonthly(year) {
    const params = year ? { year } : undefined;
    const { data } = await api.get('/dashboard/monthly', { params });
    return data;
  },

  async getCategories({ type = 'expense', month, year } = {}) {
    const params = { type };
    if (month) params.month = month;
    if (year) params.year = year;
    const { data } = await api.get('/dashboard/categories', { params });
    return data;
  },
};
