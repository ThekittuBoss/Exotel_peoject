import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  if (!user || user.role !== 'MANAGER') {
    return null;
  }

  return (
    <div className="sidebar-profile">
      <div className="profile-header">
        <div className="profile-avatar">
          {user.avatar ? (
            <img src={user.avatar} alt="Profile" className="avatar-image" />
          ) : (
            <div className="avatar-placeholder">
              {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
            </div>
          )}
        </div>
        <div className="profile-info">
          <h6 className="profile-name">{user.first_name} {user.last_name}</h6>
          <p className="profile-role">Location Manager</p>
        </div>
      </div>
      <div className="profile-details">
        <div className="profile-detail">
          <i className="bi bi-envelope"></i>
          <span>{user.email}</span>
        </div>
        <div className="profile-detail">
          <i className="bi bi-telephone"></i>
          <span>{user.phone || 'Not provided'}</span>
        </div>
        <div className="profile-detail">
          <i className="bi bi-building"></i>
          <span>{user.company?.name || 'Not assigned'}</span>
        </div>
        <div className="profile-detail">
          <i className="bi bi-geo-alt"></i>
          <span>{user.location?.name || 'Not assigned'}</span>
        </div>
      </div>
    </div>
  );
};

export default Profile;
