import apiClient from '../client';

export const userService = {
  // Get all users
  getUsers: async (params = {}) => {
    const queryParams = { ...params };
    const response = await apiClient.get('/users/', { params: queryParams });
    return response.data;
  },

  // Get a specific user by ID
  getUser: async (id) => {
    const response = await apiClient.get(`/users/${id}/`);
    return response.data;
  },

  // Create a new user (Superuser or Company Admin only)
  createUser: async (userData) => {
    const response = await apiClient.post('/users/', userData);
    return response.data;
  },

  // Update a user
  updateUser: async (id, userData) => {
    const response = await apiClient.put(`/users/${id}/`, userData);
    return response.data;
  },

  // Partially update a user
  partialUpdateUser: async (id, userData) => {
    const response = await apiClient.patch(`/users/${id}/`, userData);
    return response.data;
  },

  // Delete a user
  deleteUser: async (id) => {
    await apiClient.delete(`/users/${id}/`);
  },
};
