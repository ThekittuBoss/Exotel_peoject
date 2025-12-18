import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import InstituteForm from '../components/forms/InstituteForm';
import { leadService } from '../api/services/leadService';
import { useAuth } from '../context/AuthContext';

const InstituteList = () => {
  const [institutes, setInstitutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInstituteModal, setShowInstituteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedInstitute, setSelectedInstitute] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchInstitutes = async () => {
      try {
        setLoading(true);
        const data = await leadService.getInstitutes();
        setInstitutes(data);
      } catch (error) {
        console.error('Failed to fetch institutes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInstitutes();
  }, []);

  const filteredInstitutes = institutes.filter(institute =>
    institute.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    institute.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    institute.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleViewInstitute = (institute) => {
    setSelectedInstitute(institute);
    setShowViewModal(true);
  };

  const handleEditInstitute = (institute) => {
    setSelectedInstitute(institute);
    setShowEditModal(true);
  };

  const handleDeleteInstitute = async (instituteId) => {
    if (window.confirm('Are you sure you want to delete this institute?')) {
      try {
        await leadService.deleteInstitute(instituteId);
        setInstitutes(institutes.filter(institute => institute.id !== instituteId));
      } catch (error) {
        console.error('Failed to delete institute:', error);
        alert('Failed to delete institute. Please try again.');
      }
    }
  };

  const handleModalClose = () => {
    setShowViewModal(false);
    setShowEditModal(false);
    setSelectedInstitute(null);
    // Refresh institutes list after edit
    const fetchInstitutes = async () => {
      try {
        const data = await leadService.getInstitutes();
        setInstitutes(data);
      } catch (error) {
        console.error('Failed to fetch institutes:', error);
      }
    };
    fetchInstitutes();
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title mb-0">Institutes</h1>
          <p className="text-muted">Manage institutes and their information</p>
        </div>
        {['SUPERUSER', 'C_ADMIN', 'L_MANAGER'].includes(user?.role) && (
          <Link
            to="/leads/institutes/add"
            className="btn btn-primary"
          >
            <i className="bi bi-plus-circle me-2"></i>Add New Institute
          </Link>
        )}
      </div>



      {/* Search */}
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
                  placeholder="Search institutes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Institutes Table */}
      <div className="card">
        <div className="card-header">
          <h5 className="card-title mb-0">Institutes ({filteredInstitutes.length})</h5>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-striped mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>City</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInstitutes.map((institute) => (
                  <tr key={institute.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="logo-placeholder me-3">
                          {institute.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="fw-bold">{institute.name}</div>
                        </div>
                      </div>
                    </td>
                    <td>{institute.code || '-'}</td>
                    <td>{institute.city || '-'}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn btn-action btn-outline-primary"
                          title="View"
                          onClick={() => handleViewInstitute(institute)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          className="btn btn-action btn-outline-secondary"
                          title="Edit"
                          onClick={() => handleEditInstitute(institute)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        {['SUPERUSER', 'C_ADMIN', 'L_MANAGER'].includes(user?.role) && (
                          <button
                            className="btn btn-action btn-outline-danger"
                            title="Delete"
                            onClick={() => handleDeleteInstitute(institute.id)}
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

      {filteredInstitutes.length === 0 && (
        <div className="text-center py-5">
          <i className="bi bi-building display-1 text-muted mb-3"></i>
          <h5 className="text-muted">No institutes found</h5>
          <p className="text-muted">Try adjusting your search criteria</p>
        </div>
      )}

      {/* Institute View Modal */}
      {showViewModal && selectedInstitute && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Institute Details</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowViewModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Institute Name</label>
                    <p>{selectedInstitute.name}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Code</label>
                    <p>{selectedInstitute.code || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">City</label>
                    <p>{selectedInstitute.city || '-'}</p>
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

      {/* Institute Edit Modal */}
      {showEditModal && selectedInstitute && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Institute</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleModalClose}
                ></button>
              </div>
              <div className="modal-body">
                <InstituteForm
                  isEdit={true}
                  instituteId={selectedInstitute.id}
                  onClose={handleModalClose}
                  onSuccess={handleModalClose}
                />
              </div>
            </div>
          </div>
        </div>
      )}

    </>
  );
};

export default InstituteList;
