import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import MainLayout from '../layout/MainLayout';
import { locationService } from '../../api/services/locationService';
import { companyService } from '../../api/services/companyService';
import { userService } from '../../api/services/userService';
import { useAuth } from '../../context/AuthContext';

const LocationForm = ({ isEdit = false, onClose, locationId }) => {
  const navigate = useNavigate();
  const { id: paramId } = useParams();
  const id = locationId || paramId;
  const { user } = useAuth();
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [managers, setManagers] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    address: '',
    city: '',
    state: '',
    manager: '',
    is_active: true
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch companies for dropdown
        const companiesData = await companyService.getCompanies();
        setCompanies(companiesData);

        // Fetch users and filter managers
        const usersData = await userService.getUsers();
        const managersData = usersData.filter(user => user.role === 'MANAGER');
        setManagers(managersData);

        if (isEdit && id) {
          const locationData = await locationService.getLocation(id);
          setFormData({
            name: locationData.name || '',
            company: locationData.company?.id || '',
            address: locationData.address || '',
            city: locationData.city || '',
            state: locationData.state || '',
            manager: locationData.manager?.id || '',
            is_active: locationData.is_active !== undefined ? locationData.is_active : true
          });
        } else if (!isEdit && user) {
          // Pre-fill company for C_ADMIN
          const preFilledData = {
            name: '',
            company: '',
            address: '',
            city: '',
            state: '',
            manager: '',
            is_active: true
          };

          if (user.role === 'C_ADMIN' && user.company) {
            preFilledData.company = user.company.id;
          }

          setFormData(preFilledData);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isEdit, id, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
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
    if (!formData.name.trim()) newErrors.name = 'Location name is required';
    if (!user?.is_superuser && !formData.company) newErrors.company = 'Company is required';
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
      if (isEdit) {
        await locationService.updateLocation(id, formData);
      } else {
        await locationService.createLocation(formData);
      }
      if (onClose) {
        onClose();
      } else {
        navigate('/locations');
      }
    } catch (error) {
      console.error('Failed to save location:', error);
      setErrors({ submit: 'Failed to save location. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Check permissions
  if (!user?.is_superuser && user?.role !== 'C_ADMIN') {
    return (
      <div className="alert alert-danger">
        You don't have permission to {isEdit ? 'edit' : 'create'} locations.
      </div>
    );
  }

  return (
    <div>
      {errors.submit && (
        <div className="alert alert-danger">{errors.submit}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="name" className="form-label fw-bold">Location Name *</label>
            <input
              type="text"
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter location name"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="company" className="form-label fw-bold">Company *</label>
            <select
              className={`form-select ${errors.company ? 'is-invalid' : ''}`}
              id="company"
              name="company"
              value={formData.company}
              onChange={handleChange}
              disabled={user?.role === 'C_ADMIN'}
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            >
              <option value="">Select a company</option>
              {companies.map(company => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
            {errors.company && <div className="invalid-feedback">{errors.company}</div>}
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="city" className="form-label fw-bold">City</label>
            <input
              type="text"
              className="form-control"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Enter city"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="state" className="form-label fw-bold">State</label>
            <input
              type="text"
              className="form-control"
              id="state"
              name="state"
              value={formData.state}
              onChange={handleChange}
              placeholder="Enter state"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="manager" className="form-label fw-bold">Manager</label>
            <select
              className="form-select"
              id="manager"
              name="manager"
              value={formData.manager}
              onChange={handleChange}
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            >
              <option value="">Select a manager</option>
              {managers.map(manager => (
                <option key={manager.id} value={manager.id}>
                  {manager.first_name} {manager.last_name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="is_active" className="form-label fw-bold">Status</label>
            <select
              className="form-select"
              id="is_active"
              name="is_active"
              value={formData.is_active}
              onChange={(e) => handleChange({ target: { name: 'is_active', value: e.target.value === 'true' } })}
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            >
              <option value={true}>Active</option>
              <option value={false}>Inactive</option>
            </select>
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="address" className="form-label fw-bold">Address</label>
          <textarea
            className="form-control"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter location address"
            rows="3"
            style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
          />
        </div>

        <div className="d-flex gap-2 justify-content-end">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn"
            disabled={saving}
            style={{
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 24px',
              fontWeight: 'bold',
              color: 'white',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.boxShadow = '0 0 20px rgba(79, 172, 254, 0.6)'}
            onMouseLeave={(e) => e.target.style.boxShadow = 'none'}
          >
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                {isEdit ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <i className="bi bi-check-circle me-2"></i>
                {isEdit ? 'Update Location' : 'Create Location'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LocationForm;
