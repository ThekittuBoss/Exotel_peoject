import React, { useState, useEffect } from 'react';
import { Bar, Pie, Line } from 'react-chartjs-2';
import UserForm from './forms/UserForm';
import { userService } from '../api/services/userService';
import { useAuth } from '../context/AuthContext';

const ManagerDashboard = () => {
  const { user: currentUser } = useAuth();
  const [filters, setFilters] = useState({
    dateRange: 'last30days',
    status: '',
    agent: '',
  });

  // Agent management state
  const [agents, setAgents] = useState([]);
  const [agentsLoading, setAgentsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);





  // Demo data for Manager Dashboard
  const managerStats = {
    totalUsers: 15, // Manager + Agents
    totalAgents: 12,
    totalLeads: 245,
    activeAgents: 10,
    totalUsersChange: 8,
    totalAgentsChange: 15,
    totalLeadsChange: 22,
    activeAgentsChange: 5,
  };

  const leadsData = [
    { id: 1, name: 'John Smith', phone: '+1-555-0123', status: 'New', agent: 'Agent 1', date: '2024-01-15' },
    { id: 2, name: 'Sarah Johnson', phone: '+1-555-0124', status: 'Contacted', agent: 'Agent 2', date: '2024-01-14' },
    { id: 3, name: 'Mike Davis', phone: '+1-555-0125', status: 'Qualified', agent: 'Agent 1', date: '2024-01-13' },
    { id: 4, name: 'Emma Wilson', phone: '+1-555-0126', status: 'New', agent: 'Agent 3', date: '2024-01-12' },
    { id: 5, name: 'David Brown', phone: '+1-555-0127', status: 'Contacted', agent: 'Agent 2', date: '2024-01-11' },
  ];

  const agentPerformanceData = {
    labels: ['Agent 1', 'Agent 2', 'Agent 3', 'Agent 4', 'Agent 5'],
    datasets: [
      {
        label: 'Leads Generated',
        data: [45, 38, 32, 28, 25],
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 1,
      },
    ],
  };

  const agentCallingData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Calls Made',
        data: [25, 32, 28, 35, 42, 15, 8],
        borderColor: 'rgba(76, 175, 80, 1)',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.4,
      },
    ],
  };

  // Fetch agents on component mount
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const agentsData = await userService.getUsers();
        // Filter agents based on manager's company and location
        const filteredAgents = agentsData.filter(agent =>
          agent.role === 'AGENT' &&
          agent.company?.id === currentUser.company?.id &&
          agent.location?.id === currentUser.location?.id
        );
        setAgents(filteredAgents);
      } catch (error) {
        console.error('Failed to fetch agents:', error);
      } finally {
        setAgentsLoading(false);
      }
    };

    if (currentUser) {
      fetchAgents();
    }
  }, [currentUser]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const filteredLeads = leadsData.filter(lead => {
    if (filters.status && lead.status !== filters.status) return false;
    if (filters.agent && lead.agent !== filters.agent) return false;
    return true;
  });

  // Agent management handlers
  const handleViewAgent = (agent) => {
    setSelectedAgent(agent);
    setShowViewModal(true);
  };

  const handleEditAgent = (agent) => {
    setSelectedAgent(agent);
    setShowEditModal(true);
  };

  const handleDeleteAgent = async (agentId) => {
    if (window.confirm('Are you sure you want to delete this agent?')) {
      try {
        // In a real app, this would call an API
        setAgents(agents.filter(a => a.id !== agentId));
        alert('Agent deleted successfully');
      } catch (error) {
        console.error('Failed to delete agent:', error);
        alert('Failed to delete agent. Please try again.');
      }
    }
  };

  const handleModalClose = () => {
    setShowCreateModal(false);
    setShowViewModal(false);
    setShowEditModal(false);
    setShowCreateLeadModal(false);
    setSelectedAgent(null);
  };

  const handleAgentSuccess = async () => {
    // Refresh the agents list after successful operation
    try {
      const agentsData = await userService.getUsers();
      // Filter agents based on manager's company and location
      const filteredAgents = agentsData.filter(agent =>
        agent.role === 'AGENT' &&
        agent.company?.id === currentUser.company?.id &&
        agent.location?.id === currentUser.location?.id
      );
      setAgents(filteredAgents);
    } catch (error) {
      console.error('Failed to refresh agents list:', error);
    }
    handleModalClose();
  };

  const getStatusBadge = (isActive) => {
    return isActive
      ? <span className="badge bg-success">Active</span>
      : <span className="badge bg-secondary">Inactive</span>;
  };



  return (
    <>
      {/* Manager Stats Cards */}
      <div className="row mb-4">
        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card stat-card stat-card-green">
            <div className="card-body">
              <div className="stat-content">
                <div className="stat-label ms-2">Total Users</div>
                <div className="stat-value ms-2">{managerStats.totalUsers}</div>
                <div className="stat-change positive">
                  <i className="bi bi-arrow-up ms-2"></i> {managerStats.totalUsersChange}%
                </div>
              </div>
              <div className="stat-icon">
                <i className="bi bi-people"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card stat-card stat-card-blue">
            <div className="card-body">
              <div className="stat-content">
                <div className="stat-label ms-2">Total Agents</div>
                <div className="stat-value ms-2">{managerStats.totalAgents}</div>
                <div className="stat-change positive">
                  <i className="bi bi-arrow-up ms-2"></i> {managerStats.totalAgentsChange}%
                </div>
              </div>
              <div className="stat-icon">
                <i className="bi bi-person-badge"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card stat-card stat-card-purple">
            <div className="card-body">
              <div className="stat-content">
                <div className="stat-label ms-2">Total Leads</div>
                <div className="stat-value ms-2">{managerStats.totalLeads}</div>
                <div className="stat-change positive">
                  <i className="bi bi-arrow-up ms-2"></i> {managerStats.totalLeadsChange}%
                </div>
              </div>
              <div className="stat-icon">
                <i className="bi bi-graph-up"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card stat-card stat-card-orange">
            <div className="card-body">
              <div className="stat-content">
                <div className="stat-label ms-2">Active Agents</div>
                <div className="stat-value ms-2">{managerStats.activeAgents}</div>
                <div className="stat-change positive">
                  <i className="bi bi-arrow-up ms-2"></i> {managerStats.activeAgentsChange}%
                </div>
              </div>
              <div className="stat-icon">
                <i className="bi bi-person-check"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Leads & Filters */}
      <div className="row mb-4">
        <div className="col-lg-8 mb-4">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">Recent Leads</h5>
              <div className="d-flex gap-2 align-items-center">
                <select
                  className="form-select form-select-sm"
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                >
                  <option value="">All Status</option>
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Qualified">Qualified</option>
                </select>
                <select
                  className="form-select form-select-sm"
                  name="agent"
                  value={filters.agent}
                  onChange={handleFilterChange}
                >
                  <option value="">All Agents</option>
                  <option value="Agent 1">Agent 1</option>
                  <option value="Agent 2">Agent 2</option>
                  <option value="Agent 3">Agent 3</option>
                </select>
              </div>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-striped mb-0">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Agent</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id}>
                        <td>{lead.name}</td>
                        <td>{lead.phone}</td>
                        <td>
                          <span className={`badge ${
                            lead.status === 'New' ? 'bg-primary' :
                            lead.status === 'Contacted' ? 'bg-warning' :
                            'bg-success'
                          }`}>
                            {lead.status}
                          </span>
                        </td>
                        <td>{lead.agent}</td>
                        <td>{lead.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Leads by Status</h5>
            </div>
            <div className="card-body">
              <Pie
                data={{
                  labels: ['New', 'Contacted', 'Qualified'],
                  datasets: [{
                    data: [
                      leadsData.filter(l => l.status === 'New').length,
                      leadsData.filter(l => l.status === 'Contacted').length,
                      leadsData.filter(l => l.status === 'Qualified').length,
                    ],
                    backgroundColor: ['#007bff', '#ffc107', '#28a745'],
                  }],
                }}
                options={{ responsive: true }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row mb-4">
        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Agent Performance</h5>
            </div>
            <div className="card-body">
              <Bar data={agentPerformanceData} options={{ responsive: true }} />
            </div>
          </div>
        </div>
        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Weekly Calling Activity</h5>
            </div>
            <div className="card-body">
              <Line data={agentCallingData} options={{ responsive: true }} />
            </div>
          </div>
        </div>
      </div>

      {/* Agent Management Section */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">Agent Management</h5>
              <div className="d-flex gap-2">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowCreateModal(true)}
                >
                  <i className="bi bi-plus-circle me-2"></i>Add Agent
                </button>
              </div>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-striped mb-0">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Last Login</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agents.map((agent) => (
                      <tr key={agent.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="logo-placeholder me-3">
                              {agent.first_name.charAt(0)}{agent.last_name.charAt(0)}
                            </div>
                            <div>
                              <div className="fw-bold">{agent.first_name} {agent.last_name}</div>
                            </div>
                          </div>
                        </td>
                        <td>{agent.email}</td>
                        <td><span className="badge bg-info">{agent.role}</span></td>
                        <td>{getStatusBadge(agent.is_active)}</td>
                        <td>
                          <small>
                            {agent.last_login ? new Date(agent.last_login).toLocaleDateString() : 'Never'}
                          </small>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="btn btn-action btn-outline-primary"
                              title="View"
                              onClick={() => handleViewAgent(agent)}
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                            <button
                              className="btn btn-action btn-outline-secondary"
                              title="Edit"
                              onClick={() => handleEditAgent(agent)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-action btn-outline-danger"
                              title="Delete"
                              onClick={() => handleDeleteAgent(agent.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Agent Modal */}
      {showCreateModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create New Agent</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleModalClose}
                ></button>
              </div>
              <div className="modal-body">
                <UserForm
                  onClose={handleModalClose}
                  onSuccess={handleAgentSuccess}
                  defaultRole="AGENT"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Agent Modal */}
      {showViewModal && selectedAgent && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Agent Details</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleModalClose}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">First Name</label>
                    <p>{selectedAgent.first_name || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Last Name</label>
                    <p>{selectedAgent.last_name || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Email</label>
                    <p>{selectedAgent.email || '-'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Role</label>
                    <p><span className="badge bg-info">{selectedAgent.role}</span></p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Status</label>
                    <p>{getStatusBadge(selectedAgent.is_active)}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Last Login</label>
                    <p>{selectedAgent.last_login ? new Date(selectedAgent.last_login).toLocaleString() : 'Never'}</p>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleModalClose}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Agent Modal */}
      {showEditModal && selectedAgent && (
        <div className="modal show d-block" tabIndex="-1" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg" style={{ margin: '1.75rem auto', maxWidth: '900px' }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Agent</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleModalClose}
                ></button>
              </div>
              <div className="modal-body">
                <UserForm
                  isEdit={true}
                  userId={selectedAgent.id}
                  onClose={handleModalClose}
                  onSuccess={handleAgentSuccess}
                />
              </div>
            </div>
          </div>
        </div>
      )}



    </>
  );
};

export default ManagerDashboard;
