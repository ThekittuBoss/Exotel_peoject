import apiClient from '../client';

export const dashboardService = {
  // Get dashboard statistics
  getDashboardStats: async () => {
    const response = await apiClient.get('/dashboard/');
    return response.data;
  },
};
