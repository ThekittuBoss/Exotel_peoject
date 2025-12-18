import apiClient from '../client';

export const companyService = {
  // Get all companies (filtered by user role)
  getCompanies: async () => {
    const response = await apiClient.get('/companies/');
    return response.data;
  },

  // Get a specific company by ID
  getCompany: async (id) => {
    const response = await apiClient.get(`/companies/${id}/`);
    return response.data;
  },

  // Create a new company (Superuser only)
  createCompany: async (companyData) => {
    const response = await apiClient.post('/companies/', companyData);
    return response.data;
  },

  // Update a company
  updateCompany: async (id, companyData) => {
    const response = await apiClient.put(`/companies/${id}/`, companyData);
    return response.data;
  },

  // Partially update a company
  partialUpdateCompany: async (id, companyData) => {
    const response = await apiClient.patch(`/companies/${id}/`, companyData);
    return response.data;
  },

  // Delete a company
  deleteCompany: async (id) => {
    await apiClient.delete(`/companies/${id}/`);
  },
};
