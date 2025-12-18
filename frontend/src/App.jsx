import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';

// Layout
import MainLayout from './components/layout/MainLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import LeadDetail from './pages/LeadDetail';
import LeadForm from './pages/LeadForm';
import LeadStages from './pages/LeadStages';
import LeadSources from './pages/LeadSources';
import LeadReports from './pages/LeadReports';
import BulkUpload from './pages/BulkUpload';
import BulkUploadHistory from './pages/BulkUploadHistory';
import Users from './pages/Users';
import Locations from './pages/Locations';
import ProgramList from './pages/ProgramList';
import InstituteList from './pages/InstituteList';
import Companies from './pages/Companies';

// Styles
import './styles/global.css';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />

      {/* Protected Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        {/* Dashboard */}
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />

        {/* Lead Management */}
        <Route path="leads" element={<Leads />} />
        <Route path="leads/new" element={<LeadForm />} />
        <Route path="leads/:id" element={<LeadDetail />} />
        <Route path="leads/:id/edit" element={<LeadForm />} />
        <Route path="lead-stages" element={<LeadStages />} />
        <Route path="lead-sources" element={<LeadSources />} />
        <Route path="lead-reports" element={<LeadReports />} />
        <Route path="bulk-upload" element={<BulkUpload />} />
        <Route path="bulk-upload-history" element={<BulkUploadHistory />} />

        {/* User Management */}
        <Route path="users" element={<Users />} />

        {/* Location Management */}
        <Route path="locations" element={<Locations />} />

        {/* Program & Institute Management */}
        <Route path="programs" element={<ProgramList />} />
        <Route path="institutes" element={<InstituteList />} />

        {/* Company Management */}
        <Route path="companies" element={<Companies />} />
      </Route>

      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
