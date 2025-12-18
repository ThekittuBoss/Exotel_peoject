import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Profile from './Profile';

const Sidebar = ({ collapsed }) => {
  const location = useLocation();
  const { user } = useAuth();

  // Filter menu items based on user role
  const getMenuItems = () => {
    const allItems = [
      { path: '/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
      { path: '/companies', icon: 'bi-building', label: 'Companies', roles: ['SUPERUSER', 'C_ADMIN'] },
      { path: '/locations', icon: 'bi-geo-alt', label: 'Locations', roles: ['SUPERUSER', 'C_ADMIN'] },
      { path: '/users', icon: 'bi-people', label: 'Users' },
    ];

    if (!user) return allItems.filter(item => !item.roles);

    return allItems.filter(item => {
      if (!item.roles) return true;
      return item.roles.includes(user.role);
    });
  };

  // Get manager-specific menu items
  const getManagerMenuItems = () => {
    if (!user || !['MANAGER', 'C_ADMIN'].includes(user.role)) return [];

    return [
      { path: '/bulk-upload', icon: 'bi-upload', label: 'Bulk Upload Leads' },
      { path: '/bulk-upload-history', icon: 'bi-clock-history', label: 'Upload History' },
    ];
  };

  // Get leads menu items based on user role
  const getLeadsMenuItems = () => {
    const allItems = [
      { path: '/leads', icon: 'bi-list-ul', label: 'All Leads' },
      { path: '/leads/new', icon: 'bi-plus-circle', label: 'Create Lead', roles: ['MANAGER', 'SUPERUSER', 'C_ADMIN', 'L_MANAGER'] },
      { path: '/lead-stages', icon: 'bi-diagram-3', label: 'Stages', roles: ['SUPERUSER', 'C_ADMIN', 'L_MANAGER'] },
      { path: '/lead-sources', icon: 'bi-tag', label: 'Sources', roles: ['SUPERUSER', 'C_ADMIN', 'L_MANAGER'] },
      { path: '/lead-entities', icon: 'bi-database', label: 'Entities', roles: ['SUPERUSER'] },
      { path: '/lead-reports', icon: 'bi-bar-chart', label: 'Reports' },
    ];

    if (!user) return [];

    return allItems.filter(item => {
      if (!item.roles) return true;
      return item.roles.includes(user.role);
    });
  };

  // Get programs menu items based on user role
  const getProgramsMenuItems = () => {
    const allItems = [
      { path: '/programs', icon: 'bi-book', label: 'Program List' },
      { path: '/programs/new', icon: 'bi-plus-circle', label: 'Add Program' },
    ];

    if (!user) return [];

    return allItems.filter(item => {
      return ['SUPERUSER', 'C_ADMIN', 'L_MANAGER'].includes(user.role);
    });
  };

  // Get institutes menu items based on user role
  const getInstitutesMenuItems = () => {
    const allItems = [
      { path: '/institutes', icon: 'bi-building', label: 'Institute List' },
      { path: '/institutes/new', icon: 'bi-plus-circle', label: 'Add Institute' },
    ];

    if (!user) return [];

    return allItems.filter(item => {
      return ['SUPERUSER', 'C_ADMIN', 'L_MANAGER'].includes(user.role);
    });
  };

  const menuItems = getMenuItems();
  const managerMenuItems = getManagerMenuItems();
  const leadsMenuItems = getLeadsMenuItems();
  const programsMenuItems = getProgramsMenuItems();
  const institutesMenuItems = getInstitutesMenuItems();

  const managementItems = [
    { path: '#', icon: 'bi-graph-up', label: 'Reports' },
    { path: '#', icon: 'bi-gear', label: 'Settings' },
    { path: '#', icon: 'bi-bell', label: 'Notifications' },
  ];

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <nav className="sidebar-menu">
        <div className="sidebar-section-title">Main</div>
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`sidebar-menu-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <i className={`bi ${item.icon}`}></i>
            <span>{item.label}</span>
          </Link>
        ))}

        {managerMenuItems.length > 0 && (
          <>
            {managerMenuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-menu-item ${location.pathname === item.path ? 'active' : ''}`}
              >
                <i className={`bi ${item.icon}`}></i>
                <span>{item.label}</span>
              </Link>
            ))}
          </>
        )}

        {leadsMenuItems.length > 0 && (
          <>
            <div className="sidebar-section-title">Leads</div>
            {leadsMenuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-menu-item ${location.pathname === item.path ? 'active' : ''}`}
              >
                <i className={`bi ${item.icon}`}></i>
                <span>{item.label}</span>
              </Link>
            ))}

            {programsMenuItems.length > 0 && (
              <>
                <div className="sidebar-submenu-title">Programs</div>
                {programsMenuItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`sidebar-menu-item submenu-item ${location.pathname === item.path ? 'active' : ''}`}
                  >
                    <i className={`bi ${item.icon}`}></i>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </>
            )}

            {institutesMenuItems.length > 0 && (
              <>
                <div className="sidebar-submenu-title">Institutes</div>
                {institutesMenuItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`sidebar-menu-item submenu-item ${location.pathname === item.path ? 'active' : ''}`}
                  >
                    <i className={`bi ${item.icon}`}></i>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </>
            )}
          </>
        )}

        <div className="sidebar-section-title">Management</div>
        {managementItems.map((item, index) => (
          <a
            key={index}
            href="#"
            className="sidebar-menu-item"
            onClick={(e) => e.preventDefault()}
          >
            <i className={`bi ${item.icon}`}></i>
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
