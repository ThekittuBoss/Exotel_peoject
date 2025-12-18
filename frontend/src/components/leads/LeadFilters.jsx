import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { leadService } from '../../api/services/leadService';

const LeadFilters = ({ onFiltersChange, initialFilters = {} }) => {
  const { user } = useAuth();
  const [stages, setStages] = useState([]);
  const [subStages, setSubStages] = useState([]);
  const [filters, setFilters] = useState({
    stage_id: initialFilters.stage_id || '',
    sub_stage_id: initialFilters.sub_stage_id || '',
    assigned_to: initialFilters.assigned_to || '',
    status: initialFilters.status || '',
    date_from: initialFilters.date_from || '',
    date_to: initialFilters.date_to || '',
  });

  useEffect(() => {
    fetchStages();
  }, []);

  useEffect(() => {
    if (filters.stage_id) {
      fetchSubStages(filters.stage_id);
    }
  }, [filters.stage_id]);

  const fetchStages = async () => {
    try {
      const stagesData = await leadService.getStages({ company: user.company });
      setStages(stagesData);
    } catch (error) {
      console.error('Failed to fetch stages:', error);
    }
  };

  const fetchSubStages = async (stageId) => {
    try {
      const subStagesData = await leadService.getSubStages({ stage: stageId });
      setSubStages(subStagesData);
    } catch (error) {
      console.error('Failed to fetch sub-stages:', error);
      setSubStages([]);
    }
  };

  const fetchEntities = async () => {
    try {
      const entitiesData = await leadService.getEntities(user.company);
      setEntities(entitiesData);

      // Get searchable custom fields
      const searchableFields = [];
      for (const entity of entitiesData) {
        const fields = await leadService.getFields(entity.id);
        const searchable = fields.filter(field => field.searchable);
        searchableFields.push(...searchable.map(field => ({ ...field, entity: entity.name })));
      }
      setCustomFields(searchableFields);
    } catch (error) {
      console.error('Failed to fetch entities:', error);
    }
  };

  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleCustomFilterChange = (fieldName, value) => {
    const newFilters = {
      ...filters,
      custom_filters: {
        ...filters.custom_filters,
        [fieldName]: value
      }
    };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const emptyFilters = {
      stage_id: '',
      sub_stage_id: '',
      assigned_to: '',
      status: '',
      date_from: '',
      date_to: '',
      custom_filters: {},
    };
    setFilters(emptyFilters);
    onFiltersChange(emptyFilters);
  };

  return (
    <div className="card mb-4">
      <div className="card-header">
        <h5 className="card-title mb-0">Filters</h5>
      </div>
      <div className="card-body">
        <div className="row g-3">
          <div className="col-md-3">
            <label className="form-label">Stage</label>
            <select
              className="form-select"
              value={filters.stage}
              onChange={(e) => handleFilterChange('stage', e.target.value)}
            >
              <option value="">All Stages</option>
              {stages.map(stage => (
                <option key={stage.id} value={stage.id}>{stage.name}</option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Sub-Stage</label>
            <select
              className="form-select"
              value={filters.sub_stage}
              onChange={(e) => handleFilterChange('sub_stage', e.target.value)}
              disabled={!filters.stage}
            >
              <option value="">All Sub-Stages</option>
              {subStages.map(subStage => (
                <option key={subStage.id} value={subStage.id}>{subStage.name}</option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Assigned To</label>
            <select
              className="form-select"
              value={filters.assigned_to}
              onChange={(e) => handleFilterChange('assigned_to', e.target.value)}
            >
              <option value="">All Users</option>
              {/* This would need to be populated with users from API */}
              <option value="me">Assigned to me</option>
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Date From</label>
            <input
              type="date"
              className="form-control"
              value={filters.date_from}
              onChange={(e) => handleFilterChange('date_from', e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Date To</label>
            <input
              type="date"
              className="form-control"
              value={filters.date_to}
              onChange={(e) => handleFilterChange('date_to', e.target.value)}
            />
          </div>



          <div className="col-12">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadFilters;
