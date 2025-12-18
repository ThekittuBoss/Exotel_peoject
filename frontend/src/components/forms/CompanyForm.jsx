import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import MainLayout from '../layout/MainLayout';
import { companyService } from '../../api/services/companyService';
import { useAuth } from '../../context/AuthContext';

const CompanyForm = ({ isEdit = false, onClose, companyId }) => {
  const navigate = useNavigate();
  const { id: paramId } = useParams();
  const id = companyId || paramId;
  const { user } = useAuth();
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    website_url: '',
    address: '',
    gst_number: '',
    pan_number: '',
    industry: '',
    business_type: '',
    time_zone: '',
    currency: '',
    is_active: true
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit && id) {
      const fetchCompany = async () => {
        try {
          const data = await companyService.getCompany(id);
          setFormData({
            name: data.name || '',
            email: data.email || '',
            phone: data.phone || '',
            website_url: data.website_url || '',
            address: data.address || '',
            gst_number: data.gst_number || '',
            pan_number: data.pan_number || '',
            industry: data.industry || '',
            business_type: data.business_type || '',
            time_zone: data.time_zone || '',
            currency: data.currency || '',
            is_active: data.is_active !== undefined ? data.is_active : true
          });
        } catch (error) {
          console.error('Failed to fetch company:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchCompany();
    }
  }, [isEdit, id]);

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
    if (!formData.name.trim()) newErrors.name = 'Company name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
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
        await companyService.updateCompany(id, formData);
      } else {
        await companyService.createCompany(formData);
      }
      if (onClose) {
        onClose();
      } else {
        navigate('/companies');
      }
    } catch (error) {
      console.error('Failed to save company:', error);
      setErrors({ submit: 'Failed to save company. Please try again.' });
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
  if (!user?.is_superuser) {
    return (
      <div className="alert alert-danger">
        You don't have permission to {isEdit ? 'edit' : 'create'} companies.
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
            <label htmlFor="name" className="form-label fw-bold">Company Name *</label>
            <input
              type="text"
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter company name"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="email" className="form-label fw-bold">Email *</label>
            <input
              type="email"
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter company email"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
            {errors.email && <div className="invalid-feedback">{errors.email}</div>}
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="phone" className="form-label fw-bold">Phone *</label>
            <input
              type="tel"
              className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
            {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="website_url" className="form-label fw-bold">Website URL</label>
            <input
              type="url"
              className="form-control"
              id="website_url"
              name="website_url"
              value={formData.website_url}
              onChange={handleChange}
              placeholder="https://example.com"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="gst_number" className="form-label fw-bold">GST Number</label>
            <input
              type="text"
              className="form-control"
              id="gst_number"
              name="gst_number"
              value={formData.gst_number}
              onChange={handleChange}
              placeholder="Enter GST number"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="pan_number" className="form-label fw-bold">PAN Number</label>
            <input
              type="text"
              className="form-control"
              id="pan_number"
              name="pan_number"
              value={formData.pan_number}
              onChange={handleChange}
              placeholder="Enter PAN number"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="industry" className="form-label fw-bold">Industry</label>
            <input
              type="text"
              className="form-control"
              id="industry"
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              placeholder="Enter industry"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="business_type" className="form-label fw-bold">Business Type</label>
            <input
              type="text"
              className="form-control"
              id="business_type"
              name="business_type"
              value={formData.business_type}
              onChange={handleChange}
              placeholder="Enter business type"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="time_zone" className="form-label fw-bold">Time Zone</label>
            <input
              type="text"
              className="form-control"
              id="time_zone"
              name="time_zone"
              value={formData.time_zone}
              onChange={handleChange}
              placeholder="e.g., UTC+5:30"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
          </div>

          <div className="col-md-6 mb-3">
            <label htmlFor="currency" className="form-label fw-bold">Currency</label>
            <input
              type="text"
              className="form-control"
              id="currency"
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              placeholder="e.g., INR, USD"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
            />
          </div>
        </div>

        <div className="row">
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
          <label htmlFor="address" className="form-label fw-bold">Address *</label>
          <textarea
            className={`form-control ${errors.address ? 'is-invalid' : ''}`}
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter company address"
            rows="3"
            style={{ padding: '12px', borderRadius: '8px', border: '1px solid #e6e6e6' }}
          />
          {errors.address && <div className="invalid-feedback">{errors.address}</div>}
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
                Creating...
              </>
            ) : (
              <>
                <i className="bi bi-check-circle me-2"></i>
                Create Company
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompanyForm;
