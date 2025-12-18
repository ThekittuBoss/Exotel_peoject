import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { leadService } from '../api/services/leadService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Toast from '../components/common/Toast';

const BulkUploadHistory = () => {
  const { user } = useAuth();
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 25,
    total: 0,
    total_pages: 0,
  });

  useEffect(() => {
    fetchUploadHistory();
  }, [pagination.page]);

  const fetchUploadHistory = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        page_size: pagination.page_size,
        company: user.company,
      };

      const response = await leadService.getBulkUploadHistory(params);
      setUploads(response.results || response);
      setPagination(prev => ({
        ...prev,
        total: response.count || response.length,
        total_pages: Math.ceil((response.count || response.length) / pagination.page_size),
      }));
    } catch (error) {
      console.error('Failed to fetch upload history:', error);
      setToast({ type: 'error', message: 'Failed to load upload history' });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (upload) => {
    const successRate = upload.total_rows > 0 ? (upload.successful_leads / upload.total_rows) * 100 : 0;
    if (successRate === 100) {
      return <span className="badge bg-success">Complete</span>;
    } else if (successRate > 0) {
      return <span className="badge bg-warning">Partial</span>;
    } else {
      return <span className="badge bg-danger">Failed</span>;
    }
  };

  return (
    <div className="container-fluid">
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1 className="page-title mb-0">Bulk Upload History</h1>
          </div>

          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Upload History ({pagination.total})</h5>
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
                        <th>File Name</th>
                        <th>Uploaded By</th>
                        <th>Total Rows</th>
                        <th>Successful</th>
                        <th>Failed</th>
                        <th>Status</th>
                        <th>Upload Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {uploads.map((upload) => (
                        <tr key={upload.id}>
                          <td>
                            <div className="fw-bold">{upload.file_name}</div>
                            {upload.location_name && (
                              <small className="text-muted">Location: {upload.location_name}</small>
                            )}
                          </td>
                          <td>{upload.uploaded_by_name}</td>
                          <td>{upload.total_rows}</td>
                          <td>
                            <span className="text-success fw-bold">{upload.successful_leads}</span>
                          </td>
                          <td>
                            <span className="text-danger fw-bold">{upload.failed_rows}</span>
                          </td>
                          <td>{getStatusBadge(upload)}</td>
                          <td>{formatDate(upload.created_at)}</td>
                          <td>
                            <div className="action-buttons">
                              {upload.errors && upload.errors.length > 0 && (
                                <button
                                  className="btn btn-action btn-outline-warning"
                                  title="View Errors"
                                  onClick={() => {
                                    const errorModal = document.createElement('div');
                                    errorModal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1050; display: flex; align-items: center; justify-content: center;';
                                    errorModal.innerHTML = `
                                      <div style="background: white; padding: 20px; border-radius: 8px; max-width: 600px; max-height: 80vh; overflow-y: auto;">
                                        <h5>Upload Errors</h5>
                                        <ul style="list-style: none; padding: 0;">
                                          ${upload.errors.slice(0, 20).map(error => `<li style="margin-bottom: 8px; color: #dc3545;">${error}</li>`).join('')}
                                          ${upload.errors.length > 20 ? `<li style="margin-top: 10px; color: #6c757d;">...and ${upload.errors.length - 20} more errors</li>` : ''}
                                        </ul>
                                        <button id="closeErrorModal" style="margin-top: 15px; padding: 8px 16px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;">Close</button>
                                      </div>
                                    `;
                                    document.body.appendChild(errorModal);
                                    document.getElementById('closeErrorModal').addEventListener('click', () => errorModal.remove());
                                  }}
                                >
                                  <i className="bi bi-exclamation-triangle"></i>
                                </button>
                              )}
                              <button
                                className="btn btn-action btn-outline-info"
                                title="View Leads"
                                onClick={() => {
                                  window.open(`/leads?upload_batch=${upload.id}`, '_blank');
                                }}
                              >
                                <i className="bi bi-eye"></i>
                              </button>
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

          {uploads.length === 0 && !loading && (
            <div className="text-center py-5">
              <i className="bi bi-upload display-1 text-muted mb-3"></i>
              <h5 className="text-muted">No bulk uploads found</h5>
              <p className="text-muted">Bulk upload history will appear here once you upload leads via CSV</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BulkUploadHistory;
