import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { leadService } from '../api/services/leadService';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import LoadingSpinner from '../components/common/LoadingSpinner';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const LeadReports = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState([]);
  const [entities, setEntities] = useState([]);
  const [selectedEntity, setSelectedEntity] = useState('');
  const [selectedField, setSelectedField] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [leadsData, entitiesData] = await Promise.all([
        leadService.getLeads({ company: user.company }),
        leadService.getEntities(user.company)
      ]);

      setLeads(leadsData.results || leadsData);
      setEntities(entitiesData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStageData = () => {
    const stageCounts = {};
    leads.forEach(lead => {
      const stage = lead.stage_name || 'Unknown';
      stageCounts[stage] = (stageCounts[stage] || 0) + 1;
    });

    return {
      labels: Object.keys(stageCounts),
      datasets: [{
        label: 'Leads by Stage',
        data: Object.values(stageCounts),
        backgroundColor: [
          '#667eea',
          '#764ba2',
          '#f093fb',
          '#f5576c',
          '#4facfe',
          '#00f2fe',
          '#43e97b',
        ],
      }],
    };
  };

  const getEntityFieldData = () => {
    if (!selectedEntity || !selectedField) return null;

    const fieldCounts = {};
    leads.forEach(lead => {
      const entityData = lead.custom_data?.[selectedEntity.toLowerCase()];
      if (entityData && entityData[selectedField]) {
        const value = entityData[selectedField];
        fieldCounts[value] = (fieldCounts[value] || 0) + 1;
      }
    });

    return {
      labels: Object.keys(fieldCounts),
      datasets: [{
        label: `Leads by ${selectedField}`,
        data: Object.values(fieldCounts),
        backgroundColor: '#667eea',
        borderColor: '#667eea',
        borderWidth: 1,
      }],
    };
  };

  const getLeadsOverTimeData = () => {
    const monthlyCounts = {};
    leads.forEach(lead => {
      const date = new Date(lead.created_at);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyCounts[monthKey] = (monthlyCounts[monthKey] || 0) + 1;
    });

    const sortedMonths = Object.keys(monthlyCounts).sort();

    return {
      labels: sortedMonths.map(month => {
        const [year, monthNum] = month.split('-');
        return `${year}-${monthNum}`;
      }),
      datasets: [{
        label: 'Leads Created',
        data: sortedMonths.map(month => monthlyCounts[month]),
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.4,
      }],
    };
  };

  const getSelectedEntityFields = () => {
    const entity = entities.find(e => e.name.toLowerCase() === selectedEntity.toLowerCase());
    return entity?.fields || [];
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title mb-1">Lead Reports</h1>
          <p className="text-muted mb-0">Analytics and insights for your leads</p>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card">
            <div className="card-body text-center">
              <h3 className="text-primary">{leads.length}</h3>
              <p className="text-muted mb-0">Total Leads</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card">
            <div className="card-body text-center">
              <h3 className="text-success">
                {leads.filter(l => l.stage_name === 'Closed Won').length}
              </h3>
              <p className="text-muted mb-0">Won Leads</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card">
            <div className="card-body text-center">
              <h3 className="text-warning">
                {leads.filter(l => l.stage_name === 'Proposal').length}
              </h3>
              <p className="text-muted mb-0">In Proposal</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card">
            <div className="card-body text-center">
              <h3 className="text-info">
                {Math.round((leads.filter(l => l.stage_name === 'Closed Won').length / leads.length) * 100) || 0}%
              </h3>
              <p className="text-muted mb-0">Conversion Rate</p>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Leads by Stage</h5>
            </div>
            <div className="card-body">
              <Doughnut data={getStageData()} />
            </div>
          </div>
        </div>

        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Leads Over Time</h5>
            </div>
            <div className="card-body">
              <Line data={getLeadsOverTimeData()} />
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Custom Field Analysis</h5>
            </div>
            <div className="card-body">
              <div className="row mb-3">
                <div className="col-md-4">
                  <label className="form-label">Select Entity</label>
                  <select
                    className="form-select"
                    value={selectedEntity}
                    onChange={(e) => {
                      setSelectedEntity(e.target.value);
                      setSelectedField('');
                    }}
                  >
                    <option key="choose-entity" value="">Choose Entity</option>
                    {entities.map(entity => (
                      <option key={`entity-${entity.id}`} value={entity.name.toLowerCase()}>
                        {entity.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Select Field</label>
                  <select
                    className="form-select"
                    value={selectedField}
                    onChange={(e) => setSelectedField(e.target.value)}
                    disabled={!selectedEntity}
                  >
                    <option key="choose-field" value="">Choose Field</option>
                    {getSelectedEntityFields().map(field => (
                      <option key={`field-${field.id}`} value={field.name}>
                        {field.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedEntity && selectedField && (
                <Bar
                  data={getEntityFieldData()}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: {
                        position: 'top',
                      },
                      title: {
                        display: true,
                        text: `Leads by ${selectedField}`,
                      },
                    },
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadReports;
