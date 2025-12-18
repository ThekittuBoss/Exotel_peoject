import apiClient from '../client';

export const leadService = {
  // Get leads with optional filters and pagination
  getLeads: async (params = {}) => {
    const queryParams = { ...params };
    const response = await apiClient.get('/lead-management/leads/', { params: queryParams });
    return response.data;
  },

  // Get a specific lead by ID
  getLead: async (id) => {
    const response = await apiClient.get(`/lead-management/leads/${id}/`);
    return response.data;
  },

  // Create a new lead
  createLead: async (leadData) => {
    const response = await apiClient.post('/lead-management/leads/', leadData);
    return response.data;
  },

  // Update a lead
  updateLead: async (id, leadData) => {
    const response = await apiClient.put(`/lead-management/leads/${id}/`, leadData);
    return response.data;
  },

  // Delete a lead
  deleteLead: async (id) => {
    await apiClient.delete(`/lead-management/leads/${id}/`);
  },

  // Get stages
  getStages: async (params = {}) => {
    const queryParams = { ...params };
    const response = await apiClient.get('/lead-management/stages/', { params: queryParams });
    return response.data;
  },

  // Create stage
  createStage: async (stageData) => {
    const response = await apiClient.post('/lead-management/stages/', stageData);
    return response.data;
  },

  // Update stage
  updateStage: async (id, stageData) => {
    const response = await apiClient.put(`/lead-management/stages/${id}/`, stageData);
    return response.data;
  },

  // Delete stage
  deleteStage: async (id) => {
    await apiClient.delete(`/lead-management/stages/${id}/`);
  },

  // Get sub-stages
  getSubStages: async (params = {}) => {
    const queryParams = { ...params };
    const response = await apiClient.get('/lead-management/sub-stages/', { params: queryParams });
    return response.data;
  },

  // Create sub-stage
  createSubStage: async (subStageData) => {
    const response = await apiClient.post('/lead-management/sub-stages/', subStageData);
    return response.data;
  },

  // Update sub-stage
  updateSubStage: async (id, subStageData) => {
    const response = await apiClient.put(`/lead-management/sub-stages/${id}/`, subStageData);
    return response.data;
  },

  // Delete sub-stage
  deleteSubStage: async (id) => {
    await apiClient.delete(`/lead-management/sub-stages/${id}/`);
  },

  // Get programs
  getPrograms: async (params = {}) => {
    const queryParams = { ...params };
    const response = await apiClient.get('/lead-management/programs/', { params: queryParams });
    return response.data;
  },

  // Get institutes
  getInstitutes: async (params = {}) => {
    const queryParams = { ...params };
    const response = await apiClient.get('/lead-management/institutes/', { params: queryParams });
    return response.data;
  },

  // Create program
  createProgram: async (programData) => {
    const response = await apiClient.post('/lead-management/programs/', programData);
    return response.data;
  },

  // Update program
  updateProgram: async (id, programData) => {
    const response = await apiClient.put(`/lead-management/programs/${id}/`, programData);
    return response.data;
  },

  // Delete program
  deleteProgram: async (id) => {
    await apiClient.delete(`/lead-management/programs/${id}/`);
  },

  // Create institute
  createInstitute: async (instituteData) => {
    const response = await apiClient.post('/lead-management/institutes/', instituteData);
    return response.data;
  },

  // Update institute
  updateInstitute: async (id, instituteData) => {
    const response = await apiClient.put(`/lead-management/institutes/${id}/`, instituteData);
    return response.data;
  },

  // Delete institute
  deleteInstitute: async (id) => {
    await apiClient.delete(`/lead-management/institutes/${id}/`);
  },

  // Get sources
  getSources: async (params = {}) => {
    const queryParams = { ...params };
    const response = await apiClient.get('/lead-management/sources/', { params: queryParams });
    return response.data;
  },

  // Create source
  createSource: async (sourceData) => {
    const response = await apiClient.post('/lead-management/sources/', sourceData);
    return response.data;
  },

  // Update source
  updateSource: async (id, sourceData) => {
    const response = await apiClient.put(`/lead-management/sources/${id}/`, sourceData);
    return response.data;
  },

  // Delete source
  deleteSource: async (id) => {
    await apiClient.delete(`/lead-management/sources/${id}/`);
  },

  // Get entities (programs and institutes)
  getEntities: async () => {
    return [
      { name: 'Program' },
      { name: 'Institute' }
    ];
  },

  // Create an activity for a lead
  createActivity: async (leadId, activityData) => {
    const response = await apiClient.post('/lead-management/activities/', {
      lead: leadId,
      ...activityData
    });
    return response.data;
  },

  // Get activities for a specific lead
  getLeadActivities: async (leadId) => {
    const response = await apiClient.get(`/lead-management/activities/?lead=${leadId}`);
    return response.data;
  },

  // Bulk upload leads from CSV
  bulkUpload: async (formData) => {
    const response = await apiClient.post('/lead-management/leads/bulk_upload/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get bulk upload history
  getBulkUploadHistory: async (params = {}) => {
    const queryParams = { ...params };
    const response = await apiClient.get('/lead-management/bulk-upload-history/', { params: queryParams });
    return response.data;
  },
};
