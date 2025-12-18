import React from 'react';

const Footer = ({ collapsed }) => {
  return (
    <footer className={`footer ${collapsed ? 'collapsed' : ''}`}>
      <div className="footer-content">
        <div className="footer-left">
          <p className="mb-0">© 2024 CRM Admin Panel. All rights reserved.</p>
        </div>
        <div className="footer-right">
          <a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
          <a href="#" onClick={(e) => e.preventDefault()}>Terms of Service</a>
          <a href="#" onClick={(e) => e.preventDefault()}>Support</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
