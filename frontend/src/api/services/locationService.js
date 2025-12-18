import apiClient from '../client';

export const locationService = {
  // Get all locations
  getLocations: async (params = {}) => {
    const queryParams = { ...params };
    const response = await apiClient.get('/locations/', { params: queryParams });
    return response.data;
  },

  // Get a specific location by ID
  getLocation: async (id) => {
    const response = await apiClient.get(`/locations/${id}/`);
    return response.data;
  },

  // Create a new location (Superuser or Company Admin only)
  createLocation: async (locationData) => {
    const response = await apiClient.post('/locations/', locationData);
    return response.data;
  },

  // Update a location
  updateLocation: async (id, locationData) => {
    const response = await apiClient.put(`/locations/${id}/`, locationData);
    return response.data;
  },

  // Partially update a location
  partialUpdateLocation: async (id, locationData) => {
    const response = await apiClient.patch(`/locations/${id}/`, locationData);
    return response.data;
  },

  // Delete a location
  deleteLocation: async (id) => {
    await apiClient.delete(`/locations/${id}/`);
  },
};
