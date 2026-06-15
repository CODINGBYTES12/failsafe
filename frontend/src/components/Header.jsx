import React from 'react';
import { useAuth } from '../context/AuthContext';

const Header = ({ title, subtitle, children }) => {
  const { user } = useAuth();

  return (
    <div className="header-container">
      <div className="header-title-area">
        <h1 className="header-title">{title}</h1>
        <p className="header-subtitle">{subtitle}</p>
      </div>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {children}
      </div>
    </div>
  );
};

export default Header;
