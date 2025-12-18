import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { leadService } from '../api/services/leadService';
import { userService } from '../api/services/userService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Toast from '../components/common/Toast';

const Leads = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [filters, setFilters] = useState({
    stage_id: '',
    sub_stage_id: '',
    status: '',
    assigned_to: '',
    date_from: '',
    date_to: ''
  });
  const [stages, setStages] = useState([]);
  const [subStages, setSubStages] = useState([]);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 25,
    total: 0,
    total_pages: 0,
  });
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState(null);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [filters, pagination.page]);

  const fetchInitialData = async () => {
    try {
      const [stagesData, subStagesData, usersData] = await Promise.all([
        leadService.getStages(),
        leadService.getSubStages(),
        userService.getUsers()
      ]);
      setStages(stagesData);
      setSubStages(subStagesData);
      setUsers(usersData);
    } catch (error) {
      console.error('Failed to fetch initial data:', error);
    }
  };

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const uploadBatch = searchParams.get('upload_batch');
      const params = {
        ...filters,
        page: pagination.page,
        page_size: pagination.page_size,
        company: user.company,
      };

      // If upload_batch parameter is present, filter by it
      if (uploadBatch) {
        params.upload_batch = uploadBatch;
      }

      const response = await leadService.getLeads(params);
      setLeads(response.results || response);
      setPagination(prev => ({
        ...prev,
        total: response.count || response.length,
        total_pages: Math.ceil((response.count || response.length) / pagination.page_size),
      }));
    } catch (error) {
      console.error('Failed to fetch leads:', error);
      setToast({ type: 'error', message: 'Failed to load leads' });
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const clearFilters = () => {
    const emptyFilters = {
      stage_id: '',
      sub_stage_id: '',
      status: '',
      assigned_to: '',
      date_from: '',
      date_to: ''
    };
    setFilters(emptyFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleDeleteLead = async (leadId, leadName) => {
    const confirmDiv = document.createElement('div');
    confirmDiv.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 32px; border-radius: 16px; box-shadow: 0 12px 48px rgba(0,0,0,0.2); z-index: 1001; min-width: 400px;';
    confirmDiv.innerHTML = `
      <h3 style="margin: 0 0 16px 0; color: #1a202c; font-size: 20px;">Delete Lead</h3>
      <p style="margin: 0 0 24px 0; color: #718096;">Are you sure you want to delete <strong>${leadName}</strong>? This action cannot be undone.</p>
      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button id="cancelDelete" style="padding: 10px 24px; background: white; color: #4a5568; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer;">Cancel</button>
        <button id="confirmDelete" style="padding: 10px 24px; background: linear-gradient(135deg, #f56565 0%, #c53030 100%); color: white; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer;">Delete</button>
      </div>
    `;

    const backdrop = document.createElement('div');
    backdrop.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000;';

    document.body.appendChild(backdrop);
    document.body.appendChild(confirmDiv);

    document.getElementById('cancelDelete').addEventListener('click', () => {
      backdrop.remove();
      confirmDiv.remove();
    });

    document.getElementById('confirmDelete').addEventListener('click', async () => {
      try {
        await leadService.deleteLead(leadId);
        setToast({ type: 'success', message: `🗑️ Lead "${leadName}" deleted successfully!` });
        fetchLeads();
      } catch (error) {
        console.error('Failed to delete lead:', error);
        setToast({ type: 'error', message: 'Failed to delete lead' });
      }
      backdrop.remove();
      confirmDiv.remove();
    });
  };

  const canCreateLead = () => {
    return ['SUPERUSER', 'C_ADMIN', 'MANAGER'].includes(user.role);
  };

  const canEditLead = (lead) => {
    if (user.role === 'SUPERUSER') return true;
    if (user.role === 'C_ADMIN') return true;
    if (user.role === 'MANAGER') return true;
    if (user.role === 'AGENT' && lead.assigned_to === user.id) return true;
    return false;
  };

  const canDeleteLead = (lead) => {
    if (user.role === 'SUPERUSER') return true;
    if (user.role === 'C_ADMIN') return true;
    if (user.role === 'MANAGER') return true;
    // Agents cannot delete leads
    return false;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB'); // dd/mm/yyyy format
  };

  const getStageBadge = (stage) => {
    const colors = {
      'New': 'primary',
      'Contacted': 'info',
      'Qualified': 'warning',
      'Proposal': 'secondary',
      'Negotiation': 'dark',
      'Closed Won': 'success',
      'Closed Lost': 'danger',
    };
    return colors[stage] || 'secondary';
  };

  return (
    <div style={{
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      background: '#F5F7FA',
      minHeight: '100vh',
      width: '100%'
    }}>
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title mb-0">Leads</h1>
          <p className="text-muted">Manage and track your leads</p>
        </div>
        {canCreateLead() && (
          <Link to="/leads/new" className="btn btn-primary">
            <i className="bi bi-plus-circle me-2"></i>Add New Lead
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <select
                className="form-select"
                value={filters.stage_id}
                onChange={(e) => handleFilterChange('stage_id', e.target.value)}
              >
                <option value="">All Stages</option>
                {stages.map(stage => (
                  <option key={stage.id} value={stage.id}>{stage.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={filters.sub_stage_id}
                onChange={(e) => handleFilterChange('sub_stage_id', e.target.value)}
              >
                <option value="">All Sub-Stages</option>
                {subStages.map(subStage => (
                  <option key={subStage.id} value={subStage.id}>{subStage.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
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
              <select
                className="form-select"
                value={filters.assigned_to}
                onChange={(e) => handleFilterChange('assigned_to', e.target.value)}
              >
                <option value="">All Users</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>{user.first_name} {user.last_name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <input
                type="date"
                className="form-control"
                placeholder="From Date"
                value={filters.date_from}
                onChange={(e) => handleFilterChange('date_from', e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <input
                type="date"
                className="form-control"
                placeholder="To Date"
                value={filters.date_to}
                onChange={(e) => handleFilterChange('date_to', e.target.value)}
              />
            </div>
            <div className="col-12">
              <button
                className="btn btn-outline-secondary me-2"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="card">
        <div className="card-header">
          <h5 className="card-title mb-0">Leads ({pagination.total})</h5>
        </div>
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Stage</th>
                    <th>Source</th>
                    <th>Assigned To</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="logo-placeholder me-3">
                            {lead.first_name?.charAt(0)}{lead.last_name?.charAt(0)}
                          </div>
                          <div>
                            <div className="fw-bold">{lead.first_name} {lead.last_name}</div>
                          </div>
                        </div>
                      </td>
                      <td>{lead.email}</td>
                      <td>{lead.phone}</td>
                      <td>
                        <span className={`badge bg-${getStageBadge(lead.stage_name)}`}>
                          {lead.stage_name}
                        </span>
                      </td>
                      <td>{lead.source_name || '-'}</td>
                      <td>{lead.assigned_to_name || '-'}</td>
                      <td>{formatDate(lead.created_at)}</td>
                      <td>
                        <div className="action-buttons">
                          <Link
                            to={`/leads/${lead.id}`}
                            className="btn btn-action btn-outline-primary"
                            title="View"
                          >
                            <i className="bi bi-eye"></i>
                          </Link>
                          {canEditLead(lead) && (
                            <Link
                              to={`/leads/${lead.id}/edit`}
                              className="btn btn-action btn-outline-secondary"
                              title="Edit"
                            >
                              <i className="bi bi-pencil"></i>
                            </Link>
                          )}
                          {canDeleteLead(lead) && (
                            <button
                              className="btn btn-action btn-outline-danger"
                              title="Delete"
                              onClick={() => handleDeleteLead(lead.id, `${lead.first_name} ${lead.last_name}`)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {pagination.total_pages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <nav>
            <ul className="pagination">
              <li className={`page-item ${pagination.page === 1 ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page === 1}
                >
                  Previous
                </button>
              </li>
              {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map(pageNum => (
                <li key={pageNum} className={`page-item ${pageNum === pagination.page ? 'active' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                  >
                    {pageNum}
                  </button>
                </li>
              ))}
              <li className={`page-item ${pagination.page === pagination.total_pages ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page === pagination.total_pages}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {leads.length === 0 && !loading && (
        <div className="text-center py-5">
          <i className="bi bi-person-lines-fill display-1 text-muted mb-3"></i>
          <h5 className="text-muted">No leads found</h5>
          <p className="text-muted">Try adjusting your filters or create a new lead</p>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulkUploadModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Bulk Upload Leads</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowBulkUploadModal(false);
                    setUploadFile(null);
                    setUploadResults(null);
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <p className="text-muted">
                    Upload a CSV file to bulk import leads. Required columns: <strong>first_name, email, phone</strong>.
                    Company and Location are taken from the user who uploads the file. All other columns are optional.
                  </p>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      const csvContent = "first_name,email,phone,last_name,address,program,stage,sub_stage,next_followup_date,notes,is_active,source\nJohn Doe,john@example.com,1234567890,Doe,123 Main St,Program 1,New,Initial Contact,2024-01-15,Interested in course,true,Website";
                      const blob = new Blob([csvContent], { type: 'text/csv' });
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'sample_leads.csv';
                      a.click();
                      window.URL.revokeObjectURL(url);
                    }}
                    className="text-primary"
                  >
                    <i className="bi bi-download me-1"></i>Download Sample CSV
                  </a>
                </div>

                <div className="mb-3">
                  <label htmlFor="csvFile" className="form-label">Select CSV File</label>
                  <input
                    type="file"
                    className="form-control"
                    id="csvFile"
                    accept=".csv"
                    onChange={(e) => setUploadFile(e.target.files[0])}
                  />
                </div>

                {uploadResults && (
                  <div className="mb-3">
                    <h6>Upload Results:</h6>
                    <div className="alert alert-success">
                      <strong>Success:</strong> {uploadResults.success_count} leads imported
                    </div>
                    {uploadResults.failed_count > 0 && (
                      <div className="alert alert-danger">
                        <strong>Failed:</strong> {uploadResults.failed_count} rows failed
                        <ul className="mt-2 mb-0">
                          {uploadResults.errors.map((error, index) => (
                            <li key={index}>Row {error.row}: {error.error}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowBulkUploadModal(false);
                    setUploadFile(null);
                    setUploadResults(null);
                  }}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!uploadFile || uploading}
                  onClick={async () => {
                    if (!uploadFile) return;

                    setUploading(true);
                    try {
                      const results = await leadService.bulkUpload(uploadFile);
                      setUploadResults(results);
                      setToast({ type: 'success', message: `Bulk upload completed! ${results.success_count} leads imported.` });
                      fetchLeads(); // Refresh the leads list
                    } catch (error) {
                      console.error('Bulk upload failed:', error);
                      setToast({ type: 'error', message: 'Bulk upload failed. Please check your CSV file.' });
                    } finally {
                      setUploading(false);
                    }
                  }}
                >
                  {uploading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-upload me-2"></i>Upload
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leads;
