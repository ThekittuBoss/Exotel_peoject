import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProgramForm from '../components/forms/ProgramForm';
import { leadService } from '../api/services/leadService';
import { useAuth } from '../context/AuthContext';

const ProgramList = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        setLoading(true);
        const data = await leadService.getPrograms();
        setPrograms(data);
      } catch (error) {
        console.error('Failed to fetch programs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrograms();
  }, [user?.role]);

  const filteredPrograms = programs.filter(program =>
    program.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    program.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    program.institute?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleViewProgram = (program) => {
    setSelectedProgram(program);
    setShowViewModal(true);
  };

  const handleEditProgram = (program) => {
    setSelectedProgram(program);
    setShowEditModal(true);
  };

  const handleDeleteProgram = async (programId) => {
    if (window.confirm('Are you sure you want to delete this program?')) {
      try {
        await leadService.deleteProgram(programId);
        setPrograms(programs.filter(program => program.id !== programId));
      } catch (error) {
        console.error('Failed to delete program:', error);
        alert('Failed to delete program. Please try again.');
      }
    }
  };

  const handleModalClose = () => {
    setShowViewModal(false);
    setShowEditModal(false);
    setSelectedProgram(null);
    // Refresh programs list after edit
    const fetchPrograms = async () => {
      try {
        const data = await leadService.getPrograms();
        setPrograms(data);
      } catch (error) {
        console.error('Failed to fetch programs:', error);
      }
    };
    fetchPrograms();
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title mb-0">Programs</h1>
          <p className="text-muted">Manage programs and their information</p>
        </div>
        {['SUPERUSER', 'C_ADMIN', 'L_MANAGER'].includes(user?.role) && (
          <Link
            to="/leads/programs/add"
            className="btn btn-primary"
          >
            <i className="bi bi-plus-circle me-2"></i>Add New Program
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
                  placeholder="Search programs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Programs Table */}
      <div className="card">
        <div className="card-header">
          <h5 className="card-title mb-0">Programs ({filteredPrograms.length})</h5>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-striped mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>Duration</th>
                  <th>Fees</th>
                  <th>Institute</th>
                  <th>Batch</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPrograms.map((program) => (
                  <tr key={program.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="logo-placeholder me-3">
                          {program.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="fw-bold">{program.name}</div>
                        </div>
                      </div>
                    </td>
                    <td>{program.code || '-'}</td>
                    <td>{program.duration || '-'}</td>
                    <td>{program.fees ? `₹${program.fees}` : '-'}</td>
                    <td>{program.institute?.name || '-'}</td>
                    <td>{program.batch || '-'}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn btn-action btn-outline-primary"
                          title="View"
                          onClick={() => handleViewProgram(program)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          className="btn btn-action btn-outline-secondary"
                          title="Edit"
                          onClick={() => handleEditProgram(program)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        {['SUPERUSER', 'C_ADMIN', 'L_MANAGER'].includes(user?.role) && (
                          <button
                            className="btn btn-action btn-outline-danger"
                            title="Delete"
                            onClick={() => handleDeleteProgram(program.id)}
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

      {filteredPrograms.length === 0 && (
        <div className="text-center py-5">
          <i className="bi bi-book display-1 text-muted mb-3"></i>
          <h5 className="text-muted">No programs found</h5>
          <p className="text-muted">Try adjusting your search criteria</p>
        </div>
      )}

      {/* Program View Modal */}
      {showViewModal && selectedProgram && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Program Details</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowViewModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Program Name</label>
                    <p>{selectedProgram.name}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Code</label>
                    <p>{selectedProgram.code || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Duration</label>
                    <p>{selectedProgram.duration || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Fees</label>
                    <p>{selectedProgram.fees ? `₹${selectedProgram.fees}` : '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Institute</label>
                    <p>{selectedProgram.institute?.name || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Batch</label>
                    <p>{selectedProgram.batch || '-'}</p>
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

      {/* Program Edit Modal */}
      {showEditModal && selectedProgram && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Program</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleModalClose}
                ></button>
              </div>
              <div className="modal-body">
                <ProgramForm
                  isEdit={true}
                  programId={selectedProgram.id}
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

export default ProgramList;
