import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../config/axios';
import './EmployeeDashboard.css';

const STAT_CARDS = (s) => [
  { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>, bg: '#eff6ff', color: '#3b82f6', value: s.remainingDays, label: 'Jours restants' },
  { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>, bg: '#fef9c3', color: '#ca8a04', value: s.pendingLeaves, label: 'En attente' },
  { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>, bg: '#f0fdf4', color: '#16a34a', value: s.approvedLeaves, label: 'Congés approuvés' },
  { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>, bg: '#fdf4ff', color: '#a855f7', value: s.certificates, label: 'Mes certificats' },
];

const QUICK_LINKS = [
  { to: '/employee/leaves/create', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="12" y1="14" x2="12" y2="18"/><line x1="10" y1="16" x2="14" y2="16"/></svg>, label: 'Nouvelle demande de congé' },
  { to: '/employee/certificates/create', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="12" y1="13" x2="12" y2="17"/><line x1="10" y1="15" x2="14" y2="15"/></svg>, label: 'Demande de certificat' },
  { to: '/employee/leaves', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>, label: 'Mes congés' },
  { to: '/employee/certificates', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>, label: 'Mes certificats' },
  { to: '/employee/profile', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>, label: 'Mon profil' },
];

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalLeaves: 0, pendingLeaves: 0, approvedLeaves: 0, remainingDays: 30, certificates: 0, notifications: 0 });

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const profileRes = await axiosInstance.get('/user/employee-profile');
      const myId = profileRes.data.employee.id;
      const [leavesRes, certsRes, notifRes] = await Promise.all([
        axiosInstance.get('/leaves'),
        axiosInstance.get('/certificates'),
        axiosInstance.get('/notifications/unread-count'),
      ]);
      const myLeaves = leavesRes.data.filter(l => l.employee_id === myId);
      const myCerts  = certsRes.data.filter(c => c.employee_id === myId);
      const approved = myLeaves.filter(l => l.status === 'approved');
      const usedDays = approved.reduce((s, l) => s + (l.days || 0), 0);
      setStats({
        totalLeaves: myLeaves.length,
        pendingLeaves: myLeaves.filter(l => l.status === 'pending').length,
        approvedLeaves: approved.length,
        remainingDays: Math.max(0, 30 - usedDays),
        certificates: myCerts.length,
        notifications: notifRes.data.count || 0,
      });
    } catch (e) { console.error(e); }
  };

  const cards = STAT_CARDS(stats);

  return (
    <div className="emp-page emp-space-page">
      <div className="emp-space-header">
        <div>
          <h1 className="emp-space-title">Bonjour, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="emp-space-sub">Tableau de bord — Espace Employé</p>
        </div>
        {stats.notifications > 0 && (
          <Link to="/employee/notifications" style={{ textDecoration: 'none' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#fff1f2', color: '#e8533a', fontSize: 12, fontWeight: 700, padding: '6px 14px', borderRadius: 20, border: '1px solid #fecaca' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              {stats.notifications} notification{stats.notifications > 1 ? 's' : ''}
            </span>
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="emp-stats-grid">
        {cards.map((c, i) => (
          <div key={i} className="emp-stat-card">
            <div className="emp-stat-icon" style={{ background: c.bg, color: c.color }}>{c.icon}</div>
            <div className="emp-stat-value">{c.value}</div>
            <div className="emp-stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Balance bar */}
      <div className="emp-balance-card">
        <div className="emp-balance-item">
          <span className="emp-balance-label">Solde congés</span>
          <span className="emp-balance-value">{stats.remainingDays} j</span>
        </div>
        <div className="emp-balance-divider" />
        <div className="emp-balance-item">
          <span className="emp-balance-label">Utilisés</span>
          <span className="emp-balance-value">{30 - stats.remainingDays} j</span>
        </div>
        <div className="emp-balance-divider" />
        <div className="emp-balance-item">
          <span className="emp-balance-label">Total annuel</span>
          <span className="emp-balance-value">30 j</span>
        </div>
        <div style={{ flex: 1 }} />
        <Link to="/employee/leaves/create" className="emp-btn-add" style={{ textDecoration: 'none' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Demande de congé
        </Link>
      </div>

      {/* Two col */}
      <div className="emp-two-col">
        {/* Info panel */}
        <div className="emp-panel">
          <div className="emp-panel-head">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Informations rapides
          </div>
          <div className="emp-panel-body">
            <div className="emp-panel-row">
              <svg className="emp-panel-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span className="emp-panel-row-label">Solde</span>
              <span className="emp-panel-row-val">{stats.remainingDays} jours disponibles sur 30</span>
            </div>
            <div className="emp-panel-row">
              <svg className="emp-panel-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>
              <span className="emp-panel-row-label">En attente</span>
              <span className="emp-panel-row-val">{stats.pendingLeaves} demande{stats.pendingLeaves !== 1 ? 's' : ''} en cours</span>
            </div>
            <div className="emp-panel-row">
              <svg className="emp-panel-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
              <span className="emp-panel-row-label">Certificats</span>
              <span className="emp-panel-row-val">{stats.certificates} certificat{stats.certificates !== 1 ? 's' : ''}</span>
            </div>
            <div className="emp-panel-row">
              <svg className="emp-panel-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              <span className="emp-panel-row-label">Notifs</span>
              <span className="emp-panel-row-val">{stats.notifications} non lue{stats.notifications !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="emp-panel">
          <div className="emp-panel-head">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><polygon points="13,2 3,14 12,14 11,22 21,10 12,10"/></svg>
            Actions rapides
          </div>
          <div className="emp-panel-body">
            <div className="emp-quick-grid">
              {QUICK_LINKS.map((l, i) => (
                <Link key={i} to={l.to} className="emp-quick-btn">
                  {l.icon}
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
