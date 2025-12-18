import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
    }
  };

  return (
    <nav className="navbar navbar-custom">
      <div className="container-fluid d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <button
            className="sidebar-toggle"
            onClick={onToggleSidebar}
            title="Toggle Sidebar"
          >
            <i className="bi bi-list"></i>
          </button>
          <span className="navbar-brand mb-0">CRM Admin</span>
        </div>

        <div className="d-flex align-items-center">
          <div className="user-profile-section">
            <span className="me-2">
              Welcome, {user?.first_name || 'User'}
            </span>
            <button
              className="btn btn-outline-light btn-sm"
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right me-1"></i>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
