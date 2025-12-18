import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { leadService } from '../api/services/leadService';
import { userService } from '../api/services/userService';
import { locationService } from '../api/services/locationService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Toast from '../components/common/Toast';

const LeadForm = ({ onClose, onSuccess, isModal = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = !!id; // Determine edit mode based on presence of id parameter
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [users, setUsers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [stages, setStages] = useState([]);
  const [subStages, setSubStages] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [sources, setSources] = useState([]);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    program: '',
    location: '',
    assigned_to: '',
    stage_id: '',
    sub_stage_id: '',
    source_id: '',
    next_followup_date: '',
    notes: '',
    is_active: true
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch data for dropdowns
        const [usersData, locationsData, stagesData, subStagesData, programsData, sourcesData] = await Promise.all([
          userService.getUsers(),
          locationService.getLocations(),
          leadService.getStages(),
          leadService.getSubStages(),
          leadService.getPrograms(),
          leadService.getSources()
        ]);
        setUsers(usersData);
        setLocations(locationsData);
        setStages(stagesData);
        setSubStages(subStagesData);
        setPrograms(programsData);
        setSources(sourcesData);

        if (isEdit && id) {
          const leadData = await leadService.getLead(id);
          console.log('Lead data received:', leadData);
          setFormData({
            first_name: leadData.first_name || '',
            last_name: leadData.last_name || '',
            email: leadData.email || '',
            phone: leadData.phone || '',
            address: leadData.address || '',
            program: leadData.program || '',
            location: leadData.location || '',
            assigned_to: leadData.assigned_to ? (typeof leadData.assigned_to === 'object' ? leadData.assigned_to.id : leadData.assigned_to) : '',
            stage_id: leadData.stage_id || '',
            sub_stage_id: leadData.sub_stage_id || '',
            source_id: leadData.source_id || '',
            next_followup_date: leadData.next_followup_date ? new Date(leadData.next_followup_date).toISOString().slice(0, 16) : '',
            notes: leadData.notes || '',
            is_active: leadData.is_active
          });
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
        setToast({ type: 'error', message: 'Failed to load form data' });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    // Add validation for next_followup_date if stage requires followup
    const selectedStage = stages.find(s => s.id === parseInt(formData.stage_id));
    if (selectedStage && selectedStage.requires_followup && !formData.next_followup_date) {
      newErrors.next_followup_date = 'Next followup date is required for this stage';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      const submitData = { ...formData };
      // Convert empty strings to null for optional fields
      Object.keys(submitData).forEach(key => {
        if (submitData[key] === '') {
          submitData[key] = null;
        }
      });

      // Convert string IDs to integers where needed
      if (submitData.assigned_to) {
        submitData.assigned_to = parseInt(submitData.assigned_to);
      }
      if (submitData.program) {
        submitData.program = parseInt(submitData.program);
      }
      if (submitData.location) {
        submitData.location = parseInt(submitData.location);
      }
      if (submitData.source_id) {
        submitData.source_id = parseInt(submitData.source_id);
      }
      if (submitData.stage_id) {
        submitData.stage_id = parseInt(submitData.stage_id);
      }
      if (submitData.sub_stage_id) {
        submitData.sub_stage_id = parseInt(submitData.sub_stage_id);
      }

      if (isEdit) {
        await leadService.updateLead(id, submitData);
        setToast({ type: 'success', message: 'Lead updated successfully' });
      } else {
        await leadService.createLead(submitData);
        setToast({ type: 'success', message: 'Lead created successfully' });
      }

      // Call onSuccess callback if provided (for modal usage)
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/leads');
      }
    } catch (error) {
      console.error('Failed to save lead:', error);
      setToast({ type: 'error', message: 'Failed to save lead' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (onClose) {
      onClose();
    } else {
      navigate('/leads');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div style={{
      boxSizing: 'border-box',
      margin: 0,
      padding: 0,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      background: isModal ? 'transparent' : 'linear-gradient(135deg, #f8f9fb 0%, #e9ecef 100%)',
      minHeight: isModal ? 'auto' : '100vh',
      width: '100%'
    }}>
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <div style={{
        width: '100%',
        padding: isModal ? '0' : '40px 24px',
        maxWidth: isModal ? '100%' : '1200px',
        margin: '0 auto'
      }}>
        <div style={{
          background: 'white',
          borderRadius: isModal ? '8px' : '16px',
          boxShadow: isModal ? 'none' : '0 4px 24px rgba(0, 0, 0, 0.06)',
          padding: isModal ? '24px' : '32px',
          margin: '0 auto'
        }}>
          <div style={{
            marginBottom: '32px',
            paddingBottom: '24px',
            borderBottom: '1px solid #e9ecef'
          }}>
            <h1 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#1a1f36',
              margin: 0,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              {isEdit ? 'Edit Lead' : 'Lead Information'}
            </h1>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '24px',
            marginBottom: '32px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                First Name <span style={{ color: '#e53e3e' }}>*</span>
              </label>
              <input
                type="text"
                style={{
                  padding: '12px 16px',
                  border: `1px solid ${errors.first_name ? '#e53e3e' : '#e2e8f0'}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="Enter first name"
                required
              />
              {errors.first_name && <span style={{
                fontSize: '12px',
                color: '#e53e3e',
                marginTop: '4px'
              }}>{errors.first_name}</span>}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568'
              }}>Last Name</label>
              <input
                type="text"
                style={{
                  padding: '12px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Enter last name"
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                Email <span style={{ color: '#e53e3e' }}>*</span>
              </label>
              <input
                type="email"
                style={{
                  padding: '12px 16px',
                  border: `1px solid ${errors.email ? '#e53e3e' : '#e2e8f0'}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                required
              />
              {errors.email && <span style={{
                fontSize: '12px',
                color: '#e53e3e',
                marginTop: '4px'
              }}>{errors.email}</span>}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568'
              }}>Phone</label>
              <input
                type="tel"
                style={{
                  padding: '12px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            <div style={{
              gridColumn: '1 / -1',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568'
              }}>Address</label>
              <input
                type="text"
                style={{
                  padding: '12px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter address"
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568'
              }}>Program</label>
              <select
                style={{
                  padding: '12px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="program"
                value={formData.program}
                onChange={handleChange}
              >
                <option value="">Select a program</option>
                {programs.map(program => (
                  <option key={program.id} value={program.id}>
                    {program.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568'
              }}>Location</label>
              <select
                style={{
                  padding: '12px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="location"
                value={formData.location}
                onChange={handleChange}
              >
                <option value="">Select a location</option>
                {locations.map(location => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568'
              }}>Source</label>
              <select
                style={{
                  padding: '12px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="source_id"
                value={formData.source_id}
                onChange={handleChange}
              >
                <option value="">Select a source</option>
                {sources.map(source => (
                  <option key={source.id} value={source.id}>
                    {source.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568'
              }}>Assigned To</label>
              <select
                style={{
                  padding: '12px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="assigned_to"
                value={formData.assigned_to}
                onChange={handleChange}
              >
                <option value="">Select assignee</option>
                {users.filter(u => {
                  if (user.role === 'AGENT') {
                    return u.role === 'AGENT' && u.location === user.location;
                  }
                  return u.role === 'AGENT'; // Show all agents for managers/admins
                }).map(u => (
                  <option key={u.id} value={u.id}>
                    {u.first_name} {u.last_name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568'
              }}>Stage</label>
              <select
                style={{
                  padding: '12px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="stage_id"
                value={formData.stage_id}
                onChange={handleChange}
              >
                <option value="">Select a stage</option>
                {stages.map(stage => (
                  <option key={stage.id} value={stage.id}>
                    {stage.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568'
              }}>Sub Stage</label>
              <select
                style={{
                  padding: '12px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
                name="sub_stage_id"
                value={formData.sub_stage_id}
                onChange={handleChange}
              >
                <option value="">Select a sub stage</option>
                {subStages.filter(ss => !formData.stage_id || ss.stage === parseInt(formData.stage_id)).map(subStage => (
                  <option key={subStage.id} value={subStage.id}>
                    {subStage.name}
                  </option>
                ))}
                {formData.stage_id && subStages.filter(ss => ss.stage === parseInt(formData.stage_id)).length === 0 && (
                  <option value="" disabled>No sub-stages available for this stage</option>
                )}
              </select>
            </div>

            {stages.find(s => s.id === parseInt(formData.stage_id))?.requires_followup && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a5568',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  Next Follow-up Date <span style={{ color: '#e53e3e' }}>*</span>
                </label>
                <input
                  type="datetime-local"
                  style={{
                    padding: '12px 16px',
                    border: `1px solid ${errors.next_followup_date ? '#e53e3e' : '#e2e8f0'}`,
                    borderRadius: '8px',
                    fontSize: '14px',
                    color: '#2d3748',
                    background: 'white',
                    fontFamily: 'inherit',
                    outline: 'none'
                  }}
                  name="next_followup_date"
                  value={formData.next_followup_date}
                  onChange={handleChange}
                  required
                />
                {errors.next_followup_date && <span style={{
                  fontSize: '12px',
                  color: '#e53e3e',
                  marginTop: '4px'
                }}>{errors.next_followup_date}</span>}
              </div>
            )}

            <div style={{
              gridColumn: '1 / -1',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a5568'
              }}>Notes</label>
              <textarea
                style={{
                  padding: '12px 16px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#2d3748',
                  background: 'white',
                  fontFamily: 'inherit',
                  outline: 'none',
                  minHeight: '100px',
                  resize: 'vertical'
                }}
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Enter notes"
              />
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 0'
            }}>
              <div
                style={{
                  position: 'relative',
                  width: '48px',
                  height: '24px',
                  background: formData.is_active ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#cbd5e0',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'background 0.3s ease'
                }}
                onClick={() => setFormData(prev => ({ ...prev, is_active: !prev.is_active }))}
              >
                <div style={{
                  position: 'absolute',
                  top: '2px',
                  left: formData.is_active ? '26px' : '2px',
                  width: '20px',
                  height: '20px',
                  background: 'white',
                  borderRadius: '50%',
                  transition: 'left 0.3s ease',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                }} />
              </div>
              <span style={{
                color: '#4a5568',
                fontSize: '14px'
              }}>Active</span>
            </div>
          </div>

          <div style={{
            display: 'flex',
            gap: '16px',
            justifyContent: 'flex-end',
            paddingTop: '24px',
            borderTop: '1px solid #e9ecef'
          }}>
            <button
              type="button"
              style={{
                padding: '12px 32px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                background: 'white',
                color: '#4a5568',
                border: '1px solid #e2e8f0',
                fontFamily: 'inherit'
              }}
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '12px 32px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: saving ? 'not-allowed' : 'pointer',
                background: saving ? '#cbd5e0' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                fontFamily: 'inherit',
                boxShadow: saving ? 'none' : '0 4px 12px rgba(102, 126, 234, 0.3)',
                opacity: saving ? 0.6 : 1
              }}
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? 'Saving...' : (isEdit ? 'Update Lead' : 'Save Lead')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadForm;
