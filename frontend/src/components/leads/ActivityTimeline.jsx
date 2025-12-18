import React from 'react';

const ActivityTimeline = ({ activities }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getActivityIcon = (activityType) => {
    const icons = {
      'call': 'bi-telephone',
      'email': 'bi-envelope',
      'meeting': 'bi-calendar-event',
      'note': 'bi-sticky',
      'task': 'bi-check-circle',
      'follow_up': 'bi-arrow-repeat',
      'stage_change': 'bi-arrow-left-right',
      'assignment': 'bi-person-fill-add',
    };
    return icons[activityType] || 'bi-circle';
  };

  const getActivityColor = (activityType) => {
    const colors = {
      'call': 'text-primary',
      'email': 'text-info',
      'meeting': 'text-warning',
      'note': 'text-secondary',
      'task': 'text-success',
      'follow_up': 'text-danger',
      'stage_change': 'text-warning',
      'assignment': 'text-info',
    };
    return colors[activityType] || 'text-muted';
  };

  if (!activities || activities.length === 0) {
    return (
      <div className="text-center py-4">
        <i className="bi bi-clock-history text-muted" style={{ fontSize: '2rem' }}></i>
        <p className="text-muted mt-2">No activities yet</p>
      </div>
    );
  }

  return (
    <div className="activity-timeline">
      {activities.map((activity, index) => (
        <div key={activity.id || index} className="activity-item">
          <div className="activity-icon bg-light">
            <i className={`bi ${getActivityIcon(activity.activity_type)} ${getActivityColor(activity.activity_type)}`}></i>
          </div>
          <div className="activity-content">
            <div className="activity-title">
              {activity.title || activity.subject || `${activity.activity_type} activity`}
            </div>
            <div className="activity-time text-muted small">
              {formatDate(activity.created_at)} • {activity.user_name || 'Unknown user'}
            </div>
            {activity.description && (
              <p className="text-muted small mt-1 mb-0">{activity.description}</p>
            )}
            {activity.notes && (
              <p className="text-muted small mt-1 mb-0">{activity.notes}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ActivityTimeline;
