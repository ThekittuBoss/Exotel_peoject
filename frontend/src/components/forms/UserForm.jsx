import React, { useState, useEffect } from 'react';
import { userService } from '../../api/services/userService';
import { companyService } from '../../api/services/companyService';
import { locationService } from '../../api/services/locationService';
import { useAuth } from '../../context/AuthContext';

const UserForm = ({ isEdit = false, userId, onClose, onSuccess, defaultRole = '' }) => {
  const { user: currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [locations, setLocations] = useState([]);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    password: '',
    role: defaultRole || '',
    company: '',
    location: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch companies and locations for dropdowns
        const [companiesData, locationsData] = await Promise.all([
          companyService.getCompanies(),
          locationService.getLocations()
        ]);
        setCompanies(companiesData);
        setLocations(locationsData);

        if (isEdit && userId) {
          const userData = await userService.getUser(userId);
          setFormData({
            first_name: userData.first_name || '',
            last_name: userData.last_name || '',
            phone: userData.phone || '',
            email: userData.email || '',
            password: '', // Don't populate password for security
            role: userData.role || '',
            company: userData.company?.id || '',
            location: userData.location?.id || ''
          });
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isEdit, userId]);

  // Set default role and pre-fill company and location based on current user's role for new users
  useEffect(() => {
    if (!isEdit && currentUser && defaultRole) {
      console.log('Pre-filling form data:', { currentUser, defaultRole, currentUserCompany: currentUser.company, currentUserLocation: currentUser.location });
      setFormData(prev => {
        const newData = { ...prev };
        // Set default role if provided
        if (defaultRole && !newData.role) {
          newData.role = defaultRole;
        }
        // Pre-fill company and location
        if (currentUser.role === 'C_ADMIN' && currentUser.company && !newData.company) {
          newData.company = currentUser.company.id;
        } else if (currentUser.role === 'MANAGER' && currentUser.company && defaultRole === 'AGENT' && !newData.company) {
          newData.company = currentUser.company.id;
          console.log('Setting company for MANAGER creating AGENT:', currentUser.company.id);
          // Pre-fill location if manager has one
          if (currentUser.location && !newData.location) {
            newData.location = currentUser.location.id;
          }
        }
        console.log('New form data after pre-filling:', newData);
        return newData;
      });
    }
  }, [currentUser, isEdit, defaultRole]);

  // Additional effect to ensure company is set after role is set
  useEffect(() => {
    if (!isEdit && currentUser && formData.role === 'AGENT' && !formData.company && currentUser.company) {
      console.log('Additional pre-fill: Setting company for AGENT role');
      setFormData(prev => ({
        ...prev,
        company: currentUser.company.id
      }));
    }
  }, [formData.role, currentUser, isEdit]);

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

  const handleRoleChange = (e) => {
    const newRole = e.target.value;
    setFormData(prev => {
      const newData = {
        ...prev,
        role: newRole
      };

      // Handle company and location based on role and current user's permissions
      if (newRole === 'SUPERUSER') {
        newData.company = '';
        newData.location = '';
      } else if (currentUser?.role === 'C_ADMIN') {
        // C_ADMIN can set company for MANAGER and AGENT roles
        if (newRole === 'MANAGER' || newRole === 'AGENT') {
          newData.company = currentUser.company?.id || '';
        }
        // Clear location for MANAGER, keep for AGENT
        if (newRole === 'MANAGER') {
          newData.location = '';
        }
      } else if (currentUser?.role === 'MANAGER') {
        // MANAGER can set company and location for AGENT role
        if (newRole === 'AGENT') {
          newData.company = currentUser.company?.id || '';
          newData.location = currentUser.location?.id || '';
        }
      }

      return newData;
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!isEdit && !formData.password) newErrors.password = 'Password is required';
    if (!formData.role) newErrors.role = 'Role is required';

    // Role-specific validations
    if (formData.role === 'C_ADMIN' || formData.role === 'MANAGER' || formData.role === 'AGENT') {
      if (!formData.company) newErrors.company = 'Company is required for this role';
    }
    // Location is optional for AGENT as per model definition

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
      if (isEdit && !submitData.password) {
        delete submitData.password; // Don't send empty password on edit
      }

      if (isEdit) {
        await userService.updateUser(userId, submitData);
      } else {
        await userService.createUser(submitData);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save user:', error);
      setErrors({ submit: 'Failed to save user. Please try again.' });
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
  if (!currentUser?.is_superuser && currentUser?.role !== 'C_ADMIN' && currentUser?.role !== 'MANAGER') {
    return (
      <div className="alert alert-danger">
        You don't have permission to {isEdit ? 'edit' : 'create'} users.
      </div>
    );
  }

  // Filter locations based on selected company
  const filteredLocations = locations.filter(loc =>
    !formData.company || loc.company?.id === parseInt(formData.company)
  );

  // Determine available roles based on current user's permissions
  const getAvailableRoles = () => {
    if (currentUser?.is_superuser) {
      return [
        { value: 'C_ADMIN', label: 'Company Admin' },
        { value: 'MANAGER', label: 'Manager' },
        { value: 'AGENT', label: 'Agent' }
      ];
    } else if (currentUser?.role === 'C_ADMIN') {
      return [
        { value: 'MANAGER', label: 'Manager' },
        { value: 'AGENT', label: 'Agent' }
      ];
    } else if (currentUser?.role === 'MANAGER') {
      return [
        { value: 'AGENT', label: 'Agent' }
      ];
    }
    return [];
  };

  const availableRoles = getAvailableRoles();

  return (
    <div>
      {errors.submit && (
        <div className="alert alert-danger">{errors.submit}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="first_name" className="form-label">First Name</label>
            <input
              type="text"
              className={`form-control ${errors.first_name ? 'is-invalid' : ''}`}
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              placeholder="Enter first name"
            />
            {errors.first_name && <div className="invalid-feedback">{errors.first_name}</div>}
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="last_name" className="form-label">Last Name</label>
            <input
              type="text"
              className={`form-control ${errors.last_name ? 'is-invalid' : ''}`}
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              placeholder="Enter last name"
            />
            {errors.last_name && <div className="invalid-feedback">{errors.last_name}</div>}
          </div>
        </div>
        <div className="mb-3">
          <label htmlFor="phone" className="form-label">Phone</label>
          <input
            type="text"
            className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
          />
          {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
        </div>

        <div className="mb-3">
          <label htmlFor="email" className="form-label">Email</label>
          <input
            type="email"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter email address"
          />
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>

        {!isEdit && (
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              type="password"
              className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
            />
            {errors.password && <div className="invalid-feedback">{errors.password}</div>}
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="role" className="form-label">Role</label>
          <select
            className={`form-select ${errors.role ? 'is-invalid' : ''}`}
            id="role"
            name="role"
            value={formData.role}
            onChange={handleRoleChange}
          >
            <option value="">Select a role</option>
            {availableRoles.map(role => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
          {errors.role && <div className="invalid-feedback">{errors.role}</div>}
        </div>

        {(currentUser?.role === 'C_ADMIN' || currentUser?.role === 'MANAGER' || formData.role === 'C_ADMIN' || formData.role === 'MANAGER' || formData.role === 'AGENT') && (
          <div className="mb-3">
            <label htmlFor="company" className="form-label">Company</label>
            <select
              className={`form-select ${errors.company ? 'is-invalid' : ''}`}
              id="company"
              name="company"
              value={formData.company}
              onChange={handleChange}
              disabled={currentUser?.role === 'C_ADMIN' || currentUser?.role === 'MANAGER'}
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

        {formData.role === 'AGENT' && (
          <div className="mb-3">
            <label htmlFor="location" className="form-label">Location</label>
            <select
              className={`form-select ${errors.location ? 'is-invalid' : ''}`}
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              disabled={currentUser?.role === 'MANAGER'}
            >
              <option value="">Select a location</option>
              {filteredLocations.map(location => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
            {errors.location && <div className="invalid-feedback">{errors.location}</div>}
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
                {isEdit ? 'Update User' : 'Create User'}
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

export default UserForm;
