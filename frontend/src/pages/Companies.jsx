import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import CompanyForm from '../components/forms/CompanyForm';
import { companyService } from '../api/services/companyService';
import { useAuth } from '../context/AuthContext';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const data = await companyService.getCompanies();
        setCompanies(data);
      } catch (error) {
        console.error('Failed to fetch companies:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.industry?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (isActive) => {
    return isActive
      ? <span className="badge bg-success">Active</span>
      : <span className="badge bg-secondary">Inactive</span>;
  };

  const handleViewCompany = (company) => {
    setSelectedCompany(company);
    setShowViewModal(true);
  };

  const handleEditCompany = (company) => {
    setSelectedCompany(company);
    setShowEditModal(true);
  };

  const handleDeleteCompany = async (companyId) => {
    if (window.confirm('Are you sure you want to delete this company?')) {
      try {
        await companyService.deleteCompany(companyId);
        setCompanies(companies.filter(company => company.id !== companyId));
      } catch (error) {
        console.error('Failed to delete company:', error);
        alert('Failed to delete company. Please try again.');
      }
    }
  };

  const handleModalClose = () => {
    setShowViewModal(false);
    setShowEditModal(false);
    setSelectedCompany(null);
    // Refresh companies list after edit
    const fetchCompanies = async () => {
      try {
        const data = await companyService.getCompanies();
        setCompanies(data);
      } catch (error) {
        console.error('Failed to fetch companies:', error);
      }
    };
    fetchCompanies();
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title mb-0">Companies</h1>
          <p className="text-muted">Manage companies and their information</p>
        </div>
        {user?.is_superuser && (
          <button
            className="btn btn-primary"
            onClick={() => setShowCompanyModal(true)}
          >
            <i className="bi bi-plus-circle me-2"></i>Add New Company
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row">
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="d-flex gap-2">
                <select className="form-select">
                  <option value="">All Industries</option>
                  <option value="Technology">Technology</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Finance">Finance</option>
                  <option value="Manufacturing">Manufacturing</option>
                </select>
                <select className="form-select">
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <button className="btn btn-outline-secondary">
                  <i className="bi bi-funnel"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Companies Table */}
      <div className="card">
        <div className="card-header">
          <h5 className="card-title mb-0">Companies ({filteredCompanies.length})</h5>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-striped mb-0">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Industry</th>
                  <th>Business Type</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.map((company) => (
                  <tr key={company.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="logo-placeholder me-3">
                          {company.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="fw-bold">{company.name}</div>
                          <small className="text-muted">{company.business_type}</small>
                        </div>
                      </div>
                    </td>
                    <td>{company.email || '-'}</td>
                    <td>{company.phone || '-'}</td>
                    <td>{company.industry || '-'}</td>
                    <td>{company.business_type || '-'}</td>
                    <td>{getStatusBadge(company.is_active)}</td>
                    <td>{new Date(company.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn btn-action btn-outline-primary"
                          title="View"
                          onClick={() => handleViewCompany(company)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          className="btn btn-action btn-outline-secondary"
                          title="Edit"
                          onClick={() => handleEditCompany(company)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        {user?.is_superuser && (
                          <button
                            className="btn btn-action btn-outline-danger"
                            title="Delete"
                            onClick={() => handleDeleteCompany(company.id)}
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
        </div>
      </div>

      {filteredCompanies.length === 0 && (
        <div className="text-center py-5">
          <i className="bi bi-building display-1 text-muted mb-3"></i>
          <h5 className="text-muted">No companies found</h5>
          <p className="text-muted">Try adjusting your search criteria</p>
        </div>
      )}

      {/* Company Creation Modal */}
      {showCompanyModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create New Company</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCompanyModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <CompanyForm onClose={() => setShowCompanyModal(false)} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Company View Modal */}
      {showViewModal && selectedCompany && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Company Details</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowViewModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Company Name</label>
                    <p>{selectedCompany.name}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Email</label>
                    <p>{selectedCompany.email || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Phone</label>
                    <p>{selectedCompany.phone || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Website URL</label>
                    <p>{selectedCompany.website_url || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">GST Number</label>
                    <p>{selectedCompany.gst_number || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">PAN Number</label>
                    <p>{selectedCompany.pan_number || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Industry</label>
                    <p>{selectedCompany.industry || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Business Type</label>
                    <p>{selectedCompany.business_type || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Time Zone</label>
                    <p>{selectedCompany.time_zone || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Currency</label>
                    <p>{selectedCompany.currency || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Status</label>
                    <p>{selectedCompany.is_active ? 'Active' : 'Inactive'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Created At</label>
                    <p>{new Date(selectedCompany.created_at).toLocaleString()}</p>
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label fw-bold">Address</label>
                    <p>{selectedCompany.address || '-'}</p>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowViewModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Company Edit Modal */}
      {showEditModal && selectedCompany && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Company</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleModalClose}
                ></button>
              </div>
              <div className="modal-body">
                <CompanyForm
                  isEdit={true}
                  companyId={selectedCompany.id}
                  onClose={handleModalClose}
                />
              </div>
            </div>
          </div>
        </div>
      )}

    </>
  );
};

export default Companies;
