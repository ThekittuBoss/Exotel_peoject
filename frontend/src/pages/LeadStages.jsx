import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { leadService } from '../api/services/leadService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Toast from '../components/common/Toast';
import ConfirmDialog from '../components/common/ConfirmDialog';

const LeadStages = () => {
  const { user } = useAuth();
  const [stages, setStages] = useState([]);
  const [subStages, setSubStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('stages');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    order: 0,
    stage: '',
    requires_followup: false,
  });

  useEffect(() => {
    fetchStages();
    fetchSubStages();
  }, []);

  const fetchStages = async () => {
    try {
      const stagesData = await leadService.getStages(null);
      setStages(stagesData);
    } catch (error) {
      console.error('Failed to fetch stages:', error);
      setToast({ type: 'error', message: 'Failed to load stages' });
    } finally {
      setLoading(false);
    }
  };

  const fetchSubStages = async () => {
    try {
      // For superusers, pass company_id as query parameter
      const params = user?.is_superuser ? { company_id: user.company } : null;
      const subStagesData = await leadService.getSubStages(params);
      setSubStages(subStagesData);
    } catch (error) {
      console.error('Failed to fetch sub-stages:', error);
      setToast({ type: 'error', message: 'Failed to load sub-stages' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (activeTab === 'stages') {
        if (editingItem) {
          await leadService.updateStage(editingItem.id, formData);
          setToast({ type: 'success', message: 'Stage updated successfully' });
        } else {
          await leadService.createStage({ ...formData, company: user.company });
          setToast({ type: 'success', message: 'Stage created successfully' });
        }
        fetchStages();
      } else {
        if (editingItem) {
          await leadService.updateSubStage(editingItem.id, formData);
          setToast({ type: 'success', message: 'Sub-stage updated successfully' });
        } else {
          await leadService.createSubStage({ ...formData, company: user.company });
          setToast({ type: 'success', message: 'Sub-stage created successfully' });
        }
        fetchSubStages();
      }

      resetForm();
    } catch (error) {
      console.error('Failed to save item:', error);
      setToast({ type: 'error', message: `Failed to save ${activeTab.slice(0, -1)}` });
    }
  };

  const handleDelete = async (itemId) => {
    try {
      if (activeTab === 'stages') {
        await leadService.deleteStage(itemId);
        setToast({ type: 'success', message: 'Stage deleted successfully' });
        fetchStages();
      } else {
        await leadService.deleteSubStage(itemId);
        setToast({ type: 'success', message: 'Sub-stage deleted successfully' });
        fetchSubStages();
      }
    } catch (error) {
      console.error('Failed to delete item:', error);
      setToast({ type: 'error', message: `Failed to delete ${activeTab.slice(0, -1)}` });
    }
    setConfirmDelete(null);
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', order: 0, stage: '', requires_followup: false });
    setEditingItem(null);
    setShowCreateModal(false);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description || '',
      order: item.order || 0,
      stage: activeTab === 'sub-stages' ? item.stage?.id || '' : '',
      requires_followup: item.requires_followup || false,
    });
    setShowCreateModal(true);
  };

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
          title={`Delete ${activeTab === 'stages' ? 'Stage' : 'Sub-Stage'}`}
          message={`Are you sure you want to delete "${confirmDelete.name}"? This action cannot be undone.`}
          onConfirm={() => handleDelete(confirmDelete.id)}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'stages' ? 'active' : ''}`}
            onClick={() => setActiveTab('stages')}
          >
            Stages
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'sub-stages' ? 'active' : ''}`}
            onClick={() => setActiveTab('sub-stages')}
          >
            Sub-Stages
          </button>
        </li>
      </ul>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title mb-1">
            {activeTab === 'stages' ? 'Lead Stages' : 'Lead Sub-Stages'}
          </h1>
          <p className="text-muted mb-0">
            Manage {activeTab === 'stages' ? 'lead stages' : 'lead sub-stages'}
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <i className="bi bi-plus me-1"></i>
          Add {activeTab === 'stages' ? 'Stage' : 'Sub-Stage'}
        </button>
      </div>

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Order</th>
              {activeTab === 'stages' ? (
                <th>Sub-Stages</th>
              ) : (
                <th>Stage</th>
              )}
              <th>Follow Up Required</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(activeTab === 'stages' ? stages : subStages).map((item) => (
              <tr key={item.id}>
                <td>
                  <strong>{item.name}</strong>
                </td>
                <td>
                  <span className="text-muted small">
                    {item.description || 'No description'}
                  </span>
                </td>
                <td>{item.order || 0}</td>
                <td>
                  {activeTab === 'stages' ? (
                    <span className="badge bg-info">
                      {item.sub_stages_count || 0} sub-stages
                    </span>
                  ) : (
                    <span className="badge bg-secondary">
                      {item.stage?.name || 'N/A'}
                    </span>
                  )}
                </td>
                <td>
                  {item.requires_followup ? (
                    <span className="badge bg-success">Yes</span>
                  ) : (
                    <span className="badge bg-secondary">No</span>
                  )}
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn btn-sm btn-outline-secondary btn-action"
                      onClick={() => openEditModal(item)}
                      title="Edit"
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger btn-action"
                      onClick={() => setConfirmDelete(item)}
                      title="Delete"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingItem
                    ? `Edit ${activeTab === 'stages' ? 'Stage' : 'Sub-Stage'}`
                    : `Create New ${activeTab === 'stages' ? 'Stage' : 'Sub-Stage'}`
                  }
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={resetForm}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {activeTab === 'sub-stages' && (
                    <div className="mb-3">
                      <label className="form-label">Stage</label>
                      <select
                        className="form-select"
                        value={formData.stage}
                        onChange={(e) => setFormData(prev => ({ ...prev, stage: e.target.value }))}
                      >
                        <option value="">Select a stage (optional)</option>
                        {stages.map(stage => (
                          <option key={stage.id} value={stage.id}>{stage.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="mb-3">
                    <label className="form-label">
                      {activeTab === 'stages' ? 'Stage Name' : 'Sub-Stage Name'} *
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Order</label>
                    <input
                      type="number"
                      className="form-control"
                      value={formData.order}
                      onChange={(e) => setFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                  <div className="mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="requiresFollowup"
                        checked={formData.requires_followup}
                        onChange={(e) => setFormData(prev => ({ ...prev, requires_followup: e.target.checked }))}
                      />
                      <label className="form-check-label" htmlFor="requiresFollowup">
                        Follow Up Required
                      </label>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingItem ? 'Update' : 'Create'}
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

export default LeadStages;
