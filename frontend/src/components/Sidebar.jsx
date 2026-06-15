import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, LogOut, ShieldAlert } from 'lucide-react';

const Sidebar = ({ currentPage, setCurrentPage }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Student Directory', icon: Users },
  ];

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <ShieldAlert size={28} className="text-primary" />
        <span>FAILSAFE</span>
      </div>

      <ul className="sidebar-menu">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <li key={item.id}>
              <button
                onClick={() => setCurrentPage(item.id)}
                className={`sidebar-item-link ${currentPage === item.id || (item.id === 'students' && currentPage === 'student-detail') ? 'active' : ''}`}
                style={{ width: '100%', border: 'none', background: 'transparent', textAlign: 'left' }}
              >
                <IconComponent size={20} />
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="sidebar-footer">
        {user && (
          <div className="sidebar-user-info">
            <div className="user-avatar">
              {getInitials(user.full_name)}
            </div>
            <div className="user-details">
              <span className="user-name">{user.full_name}</span>
              <span className="user-role">{user.role}</span>
            </div>
          </div>
        )}
        <button className="btn-logout" onClick={logout}>
          <LogOut size={18} />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
