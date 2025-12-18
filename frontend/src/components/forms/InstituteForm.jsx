import React, { useState, useEffect } from 'react';
import { leadService } from '../../api/services/leadService';
import { companyService } from '../../api/services/companyService';
import { useAuth } from '../../context/AuthContext';

const InstituteForm = ({ isEdit = false, instituteId, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    city: '',
    company: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user?.role === 'SUPERUSER') {
          const companiesData = await companyService.getCompanies();
          setCompanies(companiesData);
        }

        if (isEdit && instituteId) {
          const institutesData = await leadService.getInstitutes();
          const institute = institutesData.find(i => i.id === parseInt(instituteId));
          if (institute) {
            setFormData({
              name: institute.name || '',
              code: institute.code || '',
              city: institute.city || ''
            });
          }
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isEdit, instituteId, user?.role]);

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
    if (!formData.name.trim()) newErrors.name = 'Institute name is required';
    if (!formData.code.trim()) newErrors.code = 'Institute code is required';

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
        await leadService.updateInstitute(instituteId, formData);
      } else {
        await leadService.createInstitute(formData);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save institute:', error);
      setErrors({ submit: 'Failed to save institute. Please try again.' });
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
  if (!['SUPERUSER', 'C_ADMIN', 'L_MANAGER'].includes(user?.role)) {
    return (
      <div className="alert alert-danger">
        You don't have permission to {isEdit ? 'edit' : 'create'} institutes.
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
            <label htmlFor="name" className="form-label">Institute Name</label>
            <input
              type="text"
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter institute name"
            />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="code" className="form-label">Institute Code</label>
            <input
              type="text"
              className={`form-control ${errors.code ? 'is-invalid' : ''}`}
              id="code"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="Enter institute code"
            />
            {errors.code && <div className="invalid-feedback">{errors.code}</div>}
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="city" className="form-label">City</label>
          <input
            type="text"
            className="form-control"
            id="city"
            name="city"
            value={formData.city}
            onChange={handleChange}
            placeholder="Enter city"
          />
        </div>

        {user?.role === 'SUPERUSER' && (
          <div className="mb-3">
            <label htmlFor="company" className="form-label">Company</label>
            <select
              className={`form-select ${errors.company ? 'is-invalid' : ''}`}
              id="company"
              name="company"
              value={formData.company}
              onChange={handleChange}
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
        )}

        <div className="d-flex gap-2">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                {isEdit ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <i className="bi bi-check-circle me-2"></i>
                {isEdit ? 'Update Institute' : 'Create Institute'}
              </>
            )}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default InstituteForm;
