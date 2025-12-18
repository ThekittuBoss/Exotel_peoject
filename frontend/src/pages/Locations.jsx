import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import LocationForm from '../components/forms/LocationForm';
import { locationService } from '../api/services/locationService';
import { useAuth } from '../context/AuthContext';

const Locations = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const data = await locationService.getLocations();
        setLocations(data);
      } catch (error) {
        console.error('Failed to fetch locations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, []);

  const filteredLocations = locations.filter(location =>
    location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (isActive) => {
    return isActive
      ? <span className="badge bg-success">Active</span>
      : <span className="badge bg-secondary">Inactive</span>;
  };

  const handleViewLocation = (location) => {
    setSelectedLocation(location);
    setShowViewModal(true);
  };

  const handleEditLocation = (location) => {
    setSelectedLocation(location);
    setShowEditModal(true);
  };

  const handleDeleteLocation = async (locationId) => {
    if (window.confirm('Are you sure you want to delete this location?')) {
      try {
        await locationService.deleteLocation(locationId);
        setLocations(locations.filter(location => location.id !== locationId));
      } catch (error) {
        console.error('Failed to delete location:', error);
        alert('Failed to delete location. Please try again.');
      }
    }
  };

  const handleModalClose = () => {
    setShowViewModal(false);
    setShowEditModal(false);
    setSelectedLocation(null);
    // Refresh locations list after edit
    const fetchLocations = async () => {
      try {
        const data = await locationService.getLocations();
        setLocations(data);
      } catch (error) {
        console.error('Failed to refresh locations:', error);
      }
    };
    fetchLocations();
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title mb-0">Locations</h1>
          <p className="text-muted">Manage office locations and addresses</p>
        </div>
        {(user?.is_superuser || user?.role === 'C_ADMIN') && (
          <button
            className="btn btn-primary"
            onClick={() => setShowLocationModal(true)}
          >
            <i className="bi bi-plus-circle me-2"></i>Add New Location
          </button>
        )}
      </div>

      {/* Search and Filters */}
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
                  placeholder="Search locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="d-flex gap-2">
                <select className="form-select">
                  <option value="">All Countries</option>
                  <option value="USA">USA</option>
                  <option value="UK">UK</option>
                  <option value="Canada">Canada</option>
                </select>
                <select className="form-select">
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <button className="btn btn-outline-secondary">
                  <i className="bi bi-funnel"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Locations Table */}
      <div className="card">
        <div className="card-header">
          <h5 className="card-title mb-0">Locations ({filteredLocations.length})</h5>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-striped mb-0">
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Address</th>
                  <th>Country</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLocations.map((location) => (
                  <tr key={location.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="logo-placeholder me-3">
                          <i className="bi bi-geo-alt"></i>
                        </div>
                        <div>
                          <div className="fw-bold">{location.name}</div>
                          <small className="text-muted">{location.city}, {location.state}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <small>{location.address}</small>
                    </td>
                    <td>{location.country}</td>
                    <td>{getStatusBadge(location.is_active)}</td>
                    <td>{new Date(location.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn btn-action btn-outline-primary"
                          title="View"
                          onClick={() => handleViewLocation(location)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          className="btn btn-action btn-outline-secondary"
                          title="Edit"
                          onClick={() => handleEditLocation(location)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        {(user?.is_superuser || user?.role === 'C_ADMIN') && (
                          <button
                            className="btn btn-action btn-outline-danger"
                            title="Delete"
                            onClick={() => handleDeleteLocation(location.id)}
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

      {filteredLocations.length === 0 && (
        <div className="text-center py-5">
          <i className="bi bi-geo-alt display-1 text-muted mb-3"></i>
          <h5 className="text-muted">No locations found</h5>
          <p className="text-muted">Try adjusting your search criteria</p>
        </div>
      )}

      {/* Location Creation Modal */}
      {showLocationModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create New Location</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowLocationModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <LocationForm onClose={() => setShowLocationModal(false)} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Location View Modal */}
      {showViewModal && selectedLocation && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Location Details</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowViewModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Location Name</label>
                    <p>{selectedLocation.name}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Company</label>
                    <p>{selectedLocation.company_name || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">City</label>
                    <p>{selectedLocation.city || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">State</label>
                    <p>{selectedLocation.state || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Manager</label>
                    <p>{selectedLocation.manager_name || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Status</label>
                    <p>{selectedLocation.is_active ? 'Active' : 'Inactive'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Created At</label>
                    <p>{new Date(selectedLocation.created_at).toLocaleString()}</p>
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label fw-bold">Address</label>
                    <p>{selectedLocation.address || '-'}</p>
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

      {/* Location Edit Modal */}
      {showEditModal && selectedLocation && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Location</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleModalClose}
                ></button>
              </div>
              <div className="modal-body">
                <LocationForm
                  isEdit={true}
                  locationId={selectedLocation.id}
                  onClose={handleModalClose}
                />
              </div>
            </div>
          </div>
        </div>
      )}

    </>
  );
};

export default Locations;
