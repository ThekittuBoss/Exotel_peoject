import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { dashboardService } from '../api/services/dashboardService';
import { useAuth } from '../context/AuthContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState({
    dateRange: 'last30days',
    status: '',
    agent: '',
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const dashboardStats = await dashboardService.getDashboardStats();
        setStats({
          totalCompanies: dashboardStats.total_companies,
          totalLocations: dashboardStats.total_locations,
          totalUsers: dashboardStats.total_users,
          activeUsers: dashboardStats.active_users,
          companiesChange: 0, // Placeholder, can be calculated if needed
          locationsChange: 0,
          usersChange: 0,
          activeUsersChange: 0,
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const dashboardStats = await dashboardService.getDashboardStats();
      setStats({
        totalCompanies: dashboardStats.total_companies,
        totalLocations: dashboardStats.total_locations,
        totalUsers: dashboardStats.total_users,
        activeUsers: dashboardStats.active_users,
        companiesChange: 0, // Placeholder, can be calculated if needed
        locationsChange: 0,
        usersChange: 0,
        activeUsersChange: 0,
      });
    } catch (error) {
      console.error('Failed to refresh dashboard data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const userGrowthData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'New Users',
        data: [12, 19, 3, 5, 2, 3],
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 1,
      },
    ],
  };

  const companyDistributionData = {
    labels: ['Tech', 'Finance', 'Healthcare', 'Retail', 'Other'],
    datasets: [
      {
        data: [35, 25, 20, 15, 5],
        backgroundColor: [
          '#667eea',
          '#764ba2',
          '#4facfe',
          '#43e97b',
          '#fa709a',
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="page-title mb-0">Dashboard</h1>
        <button
          className="btn btn-outline-primary"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          {refreshing ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Refreshing...
            </>
          ) : (
            <>
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh
            </>
          )}
        </button>
      </div>

      {/* Filters */}
      <div className="row mb-4">
        <div className="col-md-4 mb-3">
          <label htmlFor="dateRange" className="form-label">Date Range</label>
          <select
            className="form-select"
            id="dateRange"
            name="dateRange"
            value={filters.dateRange}
            onChange={handleFilterChange}
          >
            <option value="last7days">Last 7 Days</option>
            <option value="last30days">Last 30 Days</option>
            <option value="last90days">Last 90 Days</option>
            <option value="lastyear">Last Year</option>
          </select>
        </div>
        <div className="col-md-4 mb-3">
          <label htmlFor="company" className="form-label">Company</label>
          <select
            className="form-select"
            id="company"
            name="company"
            value={filters.company}
            onChange={handleFilterChange}
          >
            <option value="">All Companies</option>
            <option value="company1">Company 1</option>
            <option value="company2">Company 2</option>
          </select>
        </div>
        <div className="col-md-4 mb-3">
          <label htmlFor="location" className="form-label">Location</label>
          <select
            className="form-select"
            id="location"
            name="location"
            value={filters.location}
            onChange={handleFilterChange}
          >
            <option value="">All Locations</option>
            <option value="location1">Location 1</option>
            <option value="location2">Location 2</option>
          </select>
        </div>
      </div>



      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card stat-card stat-card-purple">
            <div className="card-body">
              <div className="stat-content">
                <div className="stat-label ms-2">Total Companies</div>
                <div className="stat-value ms-2">{stats.totalCompanies}</div>
                <div className="stat-change positive">
                  <i className="bi bi-arrow-up ms-2"></i> {stats.companiesChange}%
                </div>
              </div>
              <div className="stat-icon">
                <i className="bi bi-building"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card stat-card stat-card-blue">
            <div className="card-body">
              <div className="stat-content">
                <div className="stat-label ms-2">Total Locations</div>
                <div className="stat-value ms-2">{stats.totalLocations}</div>
                <div className="stat-change positive">
                  <i className="bi bi-arrow-up ms-2"></i> {stats.locationsChange}%
                </div>
              </div>
              <div className="stat-icon">
                <i className="bi bi-geo-alt"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card stat-card stat-card-green">
            <div className="card-body">
              <div className="stat-content">
                <div className="stat-label ms-2">Total Users</div>
                <div className="stat-value ms-2">{stats.totalUsers}</div>
                <div className="stat-change positive">
                  <i className="bi bi-arrow-up ms-2"></i> {stats.usersChange}%
                </div>
              </div>
              <div className="stat-icon">
                <i className="bi bi-people"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-4">
          <div className="card stat-card stat-card-orange">
            <div className="card-body">
              <div className="stat-content">
                <div className="stat-label ms-2">Active Users</div>
                <div className="stat-value ms-2">{stats.activeUsers}</div>
                <div className="stat-change positive">
                  <i className="bi bi-arrow-up ms-2"></i> {stats.activeUsersChange}%
                </div>
              </div>
              <div className="stat-icon">
                <i className="bi bi-person-check"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row mb-4">
        <div className="col-lg-8 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">User Growth</h5>
            </div>
            <div className="card-body">
              <Bar data={userGrowthData} options={{ responsive: true }} />
            </div>
          </div>
        </div>
        <div className="col-lg-4 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Company Distribution</h5>
            </div>
            <div className="card-body">
              <Pie data={companyDistributionData} options={{ responsive: true }} />
            </div>
          </div>
        </div>
      </div>



    </>
  );
};

export default Dashboard;
