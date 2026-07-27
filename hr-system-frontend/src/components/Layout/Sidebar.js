import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../config/axios';
import './Sidebar.css';

// SVG Icons inline (same style as Home page)
const Icons = {
  logo: <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12,2 22,8 22,16 12,22 2,16 2,8"/></svg>,
  dashboard: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  pending: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>,
  manager: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  employees: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  dept: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>,
  positions: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>,
  leaves: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  certs: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>,
  contracts: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10,9 9,9 8,9"/></svg>,
  messages: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
  notif: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  settings: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  logout: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  search: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    if (user?.role === 'admin') {
      const load = () => {
        axiosInstance.get('/users/pending').then(r => setPendingCount(r.data.users?.length || 0)).catch(() => {});
        axiosInstance.get('/notifications/unread-count').then(r => setNotifCount(r.data.count || 0)).catch(() => {});
      };
      load();
      const t = setInterval(load, 30000);
      return () => clearInterval(t);
    }
  }, [user]);

  const menu = [
    { path: '/dashboard', icon: Icons.dashboard, label: 'Dashboard', exact: true },
    { path: '/dashboard/pending-users', icon: Icons.pending, label: 'Demandes', badge: pendingCount },
    { path: '/dashboard/employees', icon: Icons.employees, label: 'Employés' },
    { path: '/dashboard/managers', icon: Icons.manager, label: 'Managers' },
    { path: '/dashboard/departments', icon: Icons.dept, label: 'Départements' },
    { path: '/dashboard/positions', icon: Icons.positions, label: 'Postes' },
    { path: '/dashboard/leaves', icon: Icons.leaves, label: 'Congés' },
    { path: '/dashboard/certificates', icon: Icons.certs, label: 'Certificats' },
    { path: '/dashboard/contracts', icon: Icons.contracts, label: 'Contrats' },
    { path: '/dashboard/messages', icon: Icons.messages, label: 'Messages' },
  ];

  return (
    <nav className="admin-topnav">
      {/* Logo */}
      <div className="nav-logo-wrap" onClick={() => navigate('/dashboard')}>
        <span className="nav-logo-icon">{Icons.logo}</span>
        <span className="nav-logo-text">HR System</span>
      </div>

      {/* Nav links */}
      <div className="nav-links-wrap">
        {menu.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.exact}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            {item.icon}
            <span className="nav-label">{item.label}</span>
            {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
          </NavLink>
        ))}
      </div>

      {/* Right actions */}
      <div className="nav-actions">
        <NavLink to="/dashboard/notifications" className={({ isActive }) => `nav-icon-btn${isActive ? ' active' : ''}`}>
          {Icons.notif}
          {notifCount > 0 && <span className="nav-notif-dot" />}
        </NavLink>

        <NavLink to="/dashboard/settings" className={({ isActive }) => `nav-icon-btn${isActive ? ' active' : ''}`}>
          {Icons.settings}
        </NavLink>

        <div className="nav-divider" />

        <NavLink to="/dashboard/profile" className="nav-profile-btn">
          <div className="nav-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'A'}</div>
          <span className="nav-profile-name">{user?.name?.split(' ')[0] || 'Admin'}</span>
        </NavLink>

        <button className="nav-logout-btn" onClick={() => { logout(); navigate('/'); }}>
          {Icons.logout}
          <span>Quitter</span>
        </button>
      </div>
    </nav>
  );
};

export default Sidebar;
