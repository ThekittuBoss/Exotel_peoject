import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LeadTable = ({ leads, onDelete, canEdit, pagination, onPageChange }) => {
  const { user } = useAuth();

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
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

  const renderPagination = () => {
    if (!pagination.count) return null;

    const totalPages = Math.ceil(pagination.count / 25);
    const currentPage = pagination.current_page || 1;

    return (
      <nav aria-label="Leads pagination">
        <ul className="pagination justify-content-center">
          <li className={`page-item ${!pagination.previous ? 'disabled' : ''}`}>
            <button
              className="page-link"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={!pagination.previous}
            >
              Previous
            </button>
          </li>

          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const pageNum = Math.max(1, currentPage - 2) + i;
            if (pageNum > totalPages) return null;

            return (
              <li key={pageNum} className={`page-item ${pageNum === currentPage ? 'active' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => onPageChange(pageNum)}
                >
                  {pageNum}
                </button>
              </li>
            );
          })}

          <li className={`page-item ${!pagination.next ? 'disabled' : ''}`}>
            <button
              className="page-link"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={!pagination.next}
            >
              Next
            </button>
          </li>
        </ul>
      </nav>
    );
  };

  return (
    <div>
      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Program</th>
              <th>Stage</th>
              <th>Sub-Stage</th>
              <th>Next Follow-up</th>
              <th>Assigned To</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center py-4">
                  No leads found
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <Link to={`/leads/${lead.id}`} className="text-decoration-none">
                      {lead.first_name} {lead.last_name}
                    </Link>
                  </td>
                  <td>{lead.email || '-'}</td>
                  <td>{lead.phone || '-'}</td>
                  <td>{lead.program_name || '-'}</td>
                  <td>
                    <span className={`badge bg-${getStageBadge(lead.stage_name)}`}>
                      {lead.stage_name}
                    </span>
                  </td>
                  <td>{lead.sub_stage_name || '-'}</td>
                  <td>{formatDate(lead.next_followup_date)}</td>
                  <td>{lead.assigned_to_name || '-'}</td>
                  <td>{formatDate(lead.created_at)}</td>
                  <td>
                    <div className="action-buttons">
                      <Link
                        to={`/leads/${lead.id}`}
                        className="btn btn-sm btn-outline-primary btn-action"
                        title="View"
                      >
                        <i className="bi bi-eye"></i>
                      </Link>
                      {canEdit(lead) && (
                        <Link
                          to={`/leads/${lead.id}/edit`}
                          className="btn btn-sm btn-outline-secondary btn-action"
                          title="Edit"
                        >
                          <i className="bi bi-pencil"></i>
                        </Link>
                      )}
                      {(user.role === 'SUPERUSER' || user.role === 'C_ADMIN') && (
                        <button
                          className="btn btn-sm btn-outline-danger btn-action"
                          onClick={() => onDelete(lead.id)}
                          title="Delete"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {renderPagination()}
    </div>
  );
};

export default LeadTable;
