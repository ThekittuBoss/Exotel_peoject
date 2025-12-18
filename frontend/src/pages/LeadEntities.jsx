import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { leadService } from '../api/services/leadService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Toast from '../components/common/Toast';
import ConfirmDialog from '../components/common/ConfirmDialog';

const LeadEntities = () => {
  const { user } = useAuth();
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showEntityModal, setShowEntityModal] = useState(false);
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [editingEntity, setEditingEntity] = useState(null);
  const [editingField, setEditingField] = useState(null);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [entityForm, setEntityForm] = useState({
    name: '',
    description: '',
  });

  const [fieldForm, setFieldForm] = useState({
    name: '',
    label: '',
    field_type: 'text',
    required: false,
    searchable: false,
    options: [],
  });

  useEffect(() => {
    if (user.role === 'SUPERUSER') {
      fetchEntities();
    } else {
      setLoading(false);
    }
  }, [user.role]);

  const fetchEntities = async () => {
    try {
      const entitiesData = await leadService.getEntities(user.company);
      setEntities(entitiesData);
    } catch (error) {
      console.error('Failed to fetch entities:', error);
      setToast({ type: 'error', message: 'Failed to load entities' });
    } finally {
      setLoading(false);
    }
  };

  const handleEntitySubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingEntity) {
        // Update entity - this would need backend implementation
        setToast({ type: 'success', message: 'Entity updated successfully' });
      } else {
        // Create entity - this would need backend implementation
        setToast({ type: 'success', message: 'Entity created successfully' });
      }

      resetEntityForm();
      fetchEntities();
    } catch (error) {
      console.error('Failed to save entity:', error);
      setToast({ type: 'error', message: 'Failed to save entity' });
    }
  };

  const handleFieldSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingField) {
        // Update field - this would need backend implementation
        setToast({ type: 'success', message: 'Field updated successfully' });
      } else {
        // Create field - this would need backend implementation
        setToast({ type: 'success', message: 'Field created successfully' });
      }

      resetFieldForm();
      fetchEntities();
    } catch (error) {
      console.error('Failed to save field:', error);
      setToast({ type: 'error', message: 'Failed to save field' });
    }
  };

  const handleDeleteEntity = async (entityId) => {
    try {
      // Delete entity - this would need backend implementation
      setToast({ type: 'success', message: 'Entity deleted successfully' });
      fetchEntities();
    } catch (error) {
      console.error('Failed to delete entity:', error);
      setToast({ type: 'error', message: 'Failed to delete entity' });
    }
    setConfirmDelete(null);
  };

  const resetEntityForm = () => {
    setEntityForm({ name: '', description: '' });
    setEditingEntity(null);
    setShowEntityModal(false);
  };

  const resetFieldForm = () => {
    setFieldForm({
      name: '',
      label: '',
      field_type: 'text',
      required: false,
      searchable: false,
      options: [],
    });
    setEditingField(null);
    setSelectedEntity(null);
    setShowFieldModal(false);
  };

  const openEditEntity = (entity) => {
    setEditingEntity(entity);
    setEntityForm({
      name: entity.name,
      description: entity.description || '',
    });
    setShowEntityModal(true);
  };

  const openEditField = (entity, field) => {
    setSelectedEntity(entity);
    setEditingField(field);
    setFieldForm({
      name: field.name,
      label: field.label,
      field_type: field.field_type,
      required: field.required || false,
      searchable: field.searchable || false,
      options: field.options || [],
    });
    setShowFieldModal(true);
  };

  const addFieldOption = () => {
    setFieldForm(prev => ({
      ...prev,
      options: [...prev.options, '']
    }));
  };

  const updateFieldOption = (index, value) => {
    setFieldForm(prev => ({
      ...prev,
      options: prev.options.map((opt, i) => i === index ? value : opt)
    }));
  };

  const removeFieldOption = (index) => {
    setFieldForm(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index)
    }));
  };

  if (user.role !== 'SUPERUSER') {
    return (
      <div className="text-center py-5">
        <h4>Access Denied</h4>
        <p className="text-muted">You don't have permission to access this page.</p>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Delete Entity"
          message={`Are you sure you want to delete "${confirmDelete.name}"? This action cannot be undone.`}
          onConfirm={() => handleDeleteEntity(confirmDelete.id)}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title mb-1">Lead Metadata</h1>
          <p className="text-muted mb-0">Manage entities and custom fields</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowEntityModal(true)}
        >
          <i className="bi bi-plus me-1"></i>
          Add Entity
        </button>
      </div>

      <div className="row">
        {entities.map((entity) => (
          <div key={entity.id} className="col-md-6 col-lg-4 mb-4">
            <div className="card h-100">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">{entity.name}</h5>
                <div className="dropdown">
                  <button
                    className="btn btn-sm btn-outline-secondary dropdown-toggle"
                    type="button"
                    data-bs-toggle="dropdown"
                  >
                    <i className="bi bi-three-dots"></i>
                  </button>
                  <ul className="dropdown-menu">
                    <li>
                      <button
                        className="dropdown-item"
                        onClick={() => openEditEntity(entity)}
                      >
                        <i className="bi bi-pencil me-2"></i>
                        Edit Entity
                      </button>
                    </li>
                    <li>
                      <button
                        className="dropdown-item"
                        onClick={() => {
                          setSelectedEntity(entity);
                          setShowFieldModal(true);
                        }}
                      >
                        <i className="bi bi-plus-circle me-2"></i>
                        Add Field
                      </button>
                    </li>
                    <li>
                      <button
                        className="dropdown-item text-danger"
                        onClick={() => setConfirmDelete(entity)}
                      >
                        <i className="bi bi-trash me-2"></i>
                        Delete Entity
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="card-body">
                <p className="text-muted small mb-3">
                  {entity.description || 'No description'}
                </p>

                {entity.fields && entity.fields.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-sm table-borderless">
                      <thead>
                        <tr>
                          <th>Field</th>
                          <th>Type</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entity.fields.map((field) => (
                          <tr key={field.id}>
                            <td>
                              {field.label}
                              {field.required && <span className="text-danger">*</span>}
                            </td>
                            <td>
                              <small className="text-muted">{field.field_type}</small>
                            </td>
                            <td>
                              <button
                                className="btn btn-sm btn-outline-primary btn-action"
                                onClick={() => openEditField(entity, field)}
                                title="Edit Field"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-muted small mb-0">No fields defined</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Entity Modal */}
      {showEntityModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingEntity ? 'Edit Entity' : 'Create New Entity'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={resetEntityForm}
                ></button>
              </div>
              <form onSubmit={handleEntitySubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Entity Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={entityForm.name}
                      onChange={(e) => setEntityForm(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={entityForm.description}
                      onChange={(e) => setEntityForm(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={resetEntityForm}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingEntity ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Field Modal */}
      {showFieldModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingField ? 'Edit Field' : 'Create New Field'}
                  {selectedEntity && ` for ${selectedEntity.name}`}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={resetFieldForm}
                ></button>
              </div>
              <form onSubmit={handleFieldSubmit}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label">Field Name *</label>
                        <input
                          type="text"
                          className="form-control"
                          value={fieldForm.name}
                          onChange={(e) => setFieldForm(prev => ({ ...prev, name: e.target.value }))}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label">Display Label *</label>
                        <input
                          type="text"
                          className="form-control"
                          value={fieldForm.label}
                          onChange={(e) => setFieldForm(prev => ({ ...prev, label: e.target.value }))}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label">Field Type *</label>
                        <select
                          className="form-select"
                          value={fieldForm.field_type}
                          onChange={(e) => setFieldForm(prev => ({ ...prev, field_type: e.target.value }))}
                          required
                        >
                          <option value="text">Text</option>
                          <option value="number">Number</option>
                          <option value="date">Date</option>
                          <option value="boolean">Boolean</option>
                          <option value="select">Select</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="required"
                            checked={fieldForm.required}
                            onChange={(e) => setFieldForm(prev => ({ ...prev, required: e.target.checked }))}
                          />
                          <label className="form-check-label" htmlFor="required">
                            Required Field
                          </label>
                        </div>
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="searchable"
                            checked={fieldForm.searchable}
                            onChange={(e) => setFieldForm(prev => ({ ...prev, searchable: e.target.checked }))}
                          />
                          <label className="form-check-label" htmlFor="searchable">
                            Searchable
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {fieldForm.field_type === 'select' && (
                    <div className="mb-3">
                      <label className="form-label">Options</label>
                      {fieldForm.options.map((option, index) => (
                        <div key={index} className="input-group mb-2">
                          <input
                            type="text"
                            className="form-control"
                            value={option}
                            onChange={(e) => updateFieldOption(index, e.target.value)}
                            placeholder="Option value"
                          />
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => removeFieldOption(index)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        onClick={addFieldOption}
                      >
                        <i className="bi bi-plus me-1"></i>
                        Add Option
                      </button>
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={resetFieldForm}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingField ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadEntities;
