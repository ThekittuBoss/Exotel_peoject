import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { leadService } from '../api/services/leadService';
import ActivityTimeline from '../components/leads/ActivityTimeline';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Toast from '../components/common/Toast';

const LeadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchLead();
    fetchActivities();
    if (user.company) {
      fetchEntities();
    }
  }, [id, user.company]);

  const fetchLead = async () => {
    try {
      const leadData = await leadService.getLead(id);
      setLead(leadData);
    } catch (error) {
      console.error('Failed to fetch lead:', error);
      setToast({ type: 'error', message: 'Failed to load lead details' });
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async () => {
    try {
      const activitiesData = await leadService.getLeadActivities(id);
      setActivities(activitiesData);
    } catch (error) {
      console.error('Failed to fetch activities:', error);
      setActivities([]);
    }
  };

  const fetchEntities = async () => {
    try {
      const entitiesData = await leadService.getEntities(user.company);
      setEntities(entitiesData);
    } catch (error) {
      console.error('Failed to fetch entities:', error);
    }
  };

  const canEdit = () => {
    if (user.role === 'SUPERUSER' || user.role === 'C_ADMIN') return true;
    if (user.role === 'L_MANAGER' && lead?.location === user.location) return true;
    if (user.role === 'AGENT' && lead?.assigned_to === user.id) return true;
    return false;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString();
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

  const renderCustomData = () => {
    if (!lead?.custom_data || !entities.length) return null;

    return entities.map(entity => {
      const entityData = lead.custom_data[entity.name.toLowerCase()];
      if (!entityData) return null;

      return (
        <div key={entity.id} className="mb-4">
          <h6 className="text-muted mb-3">{entity.name}</h6>
          <div className="row g-3">
            {Object.entries(entityData).map(([key, value]) => (
              <div key={key} className="col-md-6">
                <div className="border rounded p-3">
                  <small className="text-muted d-block">{key}</small>
                  <strong>{value || '-'}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!lead) {
    return (
      <div className="text-center py-5">
        <h4>Lead not found</h4>
        <Link to="/leads" className="btn btn-primary">Back to Leads</Link>
      </div>
    );
  }

  return (
    <div style={{
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      background: 'linear-gradient(135deg, #f8f9fb 0%, #e9ecef 100%)',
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

      {/* Header Section */}
      <div style={{
        width: '100%',
        padding: '40px 24px 20px',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px'
        }}>
          <div>
            <h1 style={{
              fontSize: '32px',
              fontWeight: '700',
              color: '#1a1f36',
              margin: 0,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              {lead.first_name} {lead.last_name}
            </h1>
            <p style={{
              color: '#6c757d',
              margin: '8px 0 0',
              fontSize: '16px'
            }}>
              Lead Details • {lead.program_name || 'No Program'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            {canEdit() && (
              <Link
                to={`/leads/${id}/edit`}
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  textDecoration: 'none',
                  fontFamily: 'inherit',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <i className="bi bi-pencil"></i>
                Edit Lead
              </Link>
            )}
            <Link
              to="/leads"
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                background: 'white',
                color: '#6c757d',
                border: '1px solid #e9ecef',
                textDecoration: 'none',
                fontFamily: 'inherit',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <i className="bi bi-arrow-left"></i>
              Back to Leads
            </Link>
          </div>
        </div>

        {/* Status Badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '32px'
        }}>
          <span style={{
            padding: '8px 16px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: '600',
            background: lead.is_active ? 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)' : '#e2e8f0',
            color: lead.is_active ? 'white' : '#4a5568',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <i className={`bi ${lead.is_active ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`}></i>
            {lead.is_active ? 'Active' : 'Inactive'}
          </span>
          <span style={{
            padding: '8px 16px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: '600',
            background: `linear-gradient(135deg, ${
              lead.stage_name === 'Closed Won' ? '#48bb78' :
              lead.stage_name === 'Closed Lost' ? '#f56565' :
              lead.stage_name === 'New' ? '#4299e1' :
              lead.stage_name === 'Contacted' ? '#ed8936' :
              lead.stage_name === 'Qualified' ? '#9f7aea' : '#718096'
            } 0%, ${
              lead.stage_name === 'Closed Won' ? '#38a169' :
              lead.stage_name === 'Closed Lost' ? '#e53e3e' :
              lead.stage_name === 'New' ? '#3182ce' :
              lead.stage_name === 'Contacted' ? '#dd6b20' :
              lead.stage_name === 'Qualified' ? '#805ad5' : '#4a5568'
            } 100%)`,
            color: 'white'
          }}>
            {lead.stage_name || 'No Stage'}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        width: '100%',
        padding: '0 24px 40px',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>

          {/* Lead Information Card */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)',
            padding: '32px',
            marginBottom: '24px'
          }}>
            <div style={{
              marginBottom: '32px',
              paddingBottom: '24px',
              borderBottom: '1px solid #e9ecef'
            }}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#1a1f36',
                margin: 0
              }}>
                Lead Information
              </h2>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px'
            }}>
              {/* Basic Information */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6c757d',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Full Name
                  </label>
                  <p style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#1a1f36',
                    margin: 0
                  }}>
                    {lead.first_name} {lead.last_name || ''}
                  </p>
                </div>

                <div>
                  <label style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6c757d',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Email
                  </label>
                  <p style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#1a1f36',
                    margin: 0
                  }}>
                    {lead.email || '-'}
                  </p>
                </div>

                <div>
                  <label style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6c757d',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Phone
                  </label>
                  <p style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#1a1f36',
                    margin: 0
                  }}>
                    {lead.phone || '-'}
                  </p>
                </div>

                <div>
                  <label style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6c757d',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Program
                  </label>
                  <p style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#1a1f36',
                    margin: 0
                  }}>
                    {lead.program_name || '-'}
                  </p>
                </div>
              </div>

              {/* Assignment & Location */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6c757d',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Assigned To
                  </label>
                  <p style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#1a1f36',
                    margin: 0
                  }}>
                    {lead.assigned_to_name || '-'}
                  </p>
                </div>

                <div>
                  <label style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6c757d',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Location
                  </label>
                  <p style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#1a1f36',
                    margin: 0
                  }}>
                    {lead.location_name || '-'}
                  </p>
                </div>

                <div>
                  <label style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6c757d',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Sub-Stage
                  </label>
                  <p style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#1a1f36',
                    margin: 0
                  }}>
                    {lead.sub_stage_name || '-'}
                  </p>
                </div>

                {lead.next_followup_date && (
                  <div>
                    <label style={{
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#6c757d',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: '8px',
                      display: 'block'
                    }}>
                      Next Follow-up
                    </label>
                    <p style={{
                      fontSize: '16px',
                      fontWeight: '500',
                      color: '#1a1f36',
                      margin: 0
                    }}>
                      {formatDateTime(lead.next_followup_date)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Notes Section */}
            {lead.notes && (
              <div style={{
                marginTop: '32px',
                paddingTop: '24px',
                borderTop: '1px solid #e9ecef'
              }}>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6c757d',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: '12px',
                  display: 'block'
                }}>
                  Notes
                </label>
                <div style={{
                  background: '#f8f9fa',
                  borderRadius: '8px',
                  padding: '16px',
                  fontSize: '14px',
                  color: '#4a5568',
                  lineHeight: '1.6'
                }}>
                  {lead.notes}
                </div>
              </div>
            )}

            {/* Timestamps */}
            <div style={{
              marginTop: '32px',
              paddingTop: '24px',
              borderTop: '1px solid #e9ecef',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px'
            }}>
              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6c757d',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: '8px',
                  display: 'block'
                }}>
                  Created
                </label>
                <p style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#1a1f36',
                  margin: 0
                }}>
                  {formatDateTime(lead.created_at)}
                </p>
              </div>

              <div>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#6c757d',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: '8px',
                  display: 'block'
                }}>
                  Last Updated
                </label>
                <p style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#1a1f36',
                  margin: 0
                }}>
                  {formatDateTime(lead.updated_at)}
                </p>
              </div>
            </div>

            {/* Custom Data */}
            {renderCustomData()}
          </div>

          {/* Activity Timeline Card */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)',
            padding: '32px',
            height: 'fit-content'
          }}>
            <div style={{
              marginBottom: '24px',
              paddingBottom: '16px',
              borderBottom: '1px solid #e9ecef'
            }}>
              <h3 style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#1a1f36',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <i className="bi bi-clock-history" style={{ color: '#667eea' }}></i>
                Activity Timeline
              </h3>
            </div>

            <ActivityTimeline activities={activities} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetail;
