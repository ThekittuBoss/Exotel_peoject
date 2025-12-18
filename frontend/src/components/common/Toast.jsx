import React, { useState, useEffect } from 'react';

const Toast = ({ message, type = 'info', onClose }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300); // Allow fade out animation
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = {
    success: '#28a745',
    error: '#dc3545',
    warning: '#ffc107',
    info: '#17a2b8'
  }[type] || '#17a2b8';

  return (
    <div
      className={`alert alert-dismissible fade ${visible ? 'show' : ''} mb-2`}
      style={{
        backgroundColor: bgColor,
        color: 'white',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        border: 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease'
      }}
    >
      {message}
      <button
        type="button"
        className="btn-close btn-close-white"
        onClick={() => {
          setVisible(false);
          setTimeout(onClose, 300);
        }}
      ></button>
    </div>
  );
};

export default Toast;
