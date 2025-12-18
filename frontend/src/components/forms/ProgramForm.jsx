import React, { useState, useEffect } from 'react';
import { leadService } from '../../api/services/leadService';
import { companyService } from '../../api/services/companyService';
import { useAuth } from '../../context/AuthContext';

const ProgramForm = ({ isEdit = false, programId, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [institutes, setInstitutes] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    duration: '',
    fees: '',
    institute: '',
    batch: '',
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

        // Fetch institutes for dropdown
        const institutesData = await leadService.getInstitutes();
        setInstitutes(institutesData);

        if (isEdit && programId) {
          const programData = await leadService.getPrograms({ id: programId });
          const program = programData.find(p => p.id === parseInt(programId));
          if (program) {
            setFormData({
              name: program.name || '',
              code: program.code || '',
              duration: program.duration || '',
              fees: program.fees || '',
              institute: program.institute?.id || '',
              batch: program.batch || ''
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
  }, [isEdit, programId, user?.role]);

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
    if (!formData.name.trim()) newErrors.name = 'Program name is required';
    if (!formData.code.trim()) newErrors.code = 'Program code is required';
    if (!formData.institute) newErrors.institute = 'Institute is required';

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
      // Prepare data for submission
      const submitData = { ...formData };
      submitData.fees = submitData.fees ? parseFloat(submitData.fees) : null;

      if (isEdit) {
        await leadService.updateProgram(programId, submitData);
      } else {
        await leadService.createProgram(submitData);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save program:', error);
      setErrors({ submit: 'Failed to save program. Please try again.' });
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
        You don't have permission to {isEdit ? 'edit' : 'create'} programs.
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
            <label htmlFor="name" className="form-label">Program Name</label>
            <input
              type="text"
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter program name"
            />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="code" className="form-label">Program Code</label>
            <input
              type="text"
              className={`form-control ${errors.code ? 'is-invalid' : ''}`}
              id="code"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="Enter program code"
            />
            {errors.code && <div className="invalid-feedback">{errors.code}</div>}
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="duration" className="form-label">Duration</label>
            <input
              type="text"
              className="form-control"
              id="duration"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              placeholder="e.g., 6 months, 1 year"
            />
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="fees" className="form-label">Fees</label>
            <input
              type="number"
              className="form-control"
              id="fees"
              name="fees"
              value={formData.fees}
              onChange={handleChange}
              placeholder="Enter fees amount"
              min="0"
              step="0.01"
            />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="institute" className="form-label">Institute</label>
            <select
              className={`form-select ${errors.institute ? 'is-invalid' : ''}`}
              id="institute"
              name="institute"
              value={formData.institute}
              onChange={handleChange}
            >
              <option value="">Select an institute</option>
              {institutes.map(institute => (
                <option key={institute.id} value={institute.id}>
                  {institute.name}
                </option>
              ))}
            </select>
            {errors.institute && <div className="invalid-feedback">{errors.institute}</div>}
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="batch" className="form-label">Batch</label>
            <input
              type="text"
              className="form-control"
              id="batch"
              name="batch"
              value={formData.batch}
              onChange={handleChange}
              placeholder="e.g., 2024, Summer 2024"
            />
          </div>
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
                {isEdit ? 'Update Program' : 'Create Program'}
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

export default ProgramForm;
