import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Settings.css';

const Settings = () => {
  const { user } = useAuth();
  const [tab, setTab]         = useState('profile');
  const [success, setSuccess] = useState('');

  const [profileData, setProfileData] = useState({
    name: '', email: '',
    current_password: '', new_password: '', confirm_password: '',
  });

  const [companyData, setCompanyData] = useState({
    company_name: 'HR System',
    company_email: 'contact@hrsystem.com',
    company_phone: '+212 6 00 00 00 00',
    company_address: 'Casablanca, Maroc',
    working_hours: '9:00 - 18:00',
    annual_leave_days: '30',
  });

  const [systemData, setSystemData] = useState({
    timezone: 'Africa/Casablanca',
    date_format: 'DD/MM/YYYY',
    notifications_enabled: true,
    email_notifications: true,
  });

  useEffect(() => {
    if (user) setProfileData(p => ({ ...p, name: user.name || '', email: user.email || '' }));
  }, [user]);

  const notify = () => { setSuccess('Paramètres mis à jour avec succès'); setTimeout(() => setSuccess(''), 3000); };

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    if (profileData.new_password && profileData.new_password !== profileData.confirm_password) {
      alert('Les mots de passe ne correspondent pas'); return;
    }
    notify();
    setProfileData(p => ({ ...p, current_password: '', new_password: '', confirm_password: '' }));
  };

  const sp = (field, val) => setProfileData(p => ({ ...p, [field]: val }));
  const sc = (field, val) => setCompanyData(p => ({ ...p, [field]: val }));
  const ss = (field, val) => setSystemData(p => ({ ...p, [field]: val }));

  const tabs = [
    { key: 'profile', label: 'Profil', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> },
    { key: 'company', label: 'Entreprise', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg> },
    { key: 'system',  label: 'Système',   icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg> },
  ];

  return (
    <div className="stg-page">
      <div className="stg-header">
        <div className="stg-header-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
        </div>
        <div>
          <h1>Paramètres</h1>
          <p>Gérez les préférences et la configuration du système</p>
        </div>
      </div>

      {success && (
        <div className="stg-alert">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16"><polyline points="20,6 9,17 4,12"/></svg>
          {success}
        </div>
      )}

      <div className="stg-layout">
        {/* Sidebar nav */}
        <nav className="stg-nav">
          {tabs.map(t => (
            <button key={t.key} className={`stg-nav-item ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
              <span className="stg-nav-icon">{t.icon}</span>
              {t.label}
              {tab === t.key && <span className="stg-nav-arrow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14"><polyline points="9,18 15,12 9,6"/></svg></span>}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="stg-content">

          {/* Profil */}
          {tab === 'profile' && (
            <form onSubmit={handleProfileSubmit} className="stg-form">
              <div className="stg-section-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                Informations personnelles
              </div>
              <div className="stg-row">
                <div className="stg-field">
                  <label>Nom complet</label>
                  <input type="text" value={profileData.name} onChange={e => sp('name', e.target.value)} placeholder="Votre nom complet"/>
                </div>
                <div className="stg-field">
                  <label>Email</label>
                  <input type="email" value={profileData.email} onChange={e => sp('email', e.target.value)} placeholder="votre@email.com"/>
                </div>
              </div>

              <div className="stg-divider">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                Changer le mot de passe
              </div>
              <div className="stg-field">
                <label>Mot de passe actuel</label>
                <input type="password" value={profileData.current_password} onChange={e => sp('current_password', e.target.value)} placeholder="••••••••"/>
              </div>
              <div className="stg-row">
                <div className="stg-field">
                  <label>Nouveau mot de passe</label>
                  <input type="password" value={profileData.new_password} onChange={e => sp('new_password', e.target.value)} placeholder="••••••••"/>
                </div>
                <div className="stg-field">
                  <label>Confirmer</label>
                  <input type="password" value={profileData.confirm_password} onChange={e => sp('confirm_password', e.target.value)} placeholder="••••••••"/>
                </div>
              </div>
              <div className="stg-footer">
                <button type="submit" className="stg-btn-save">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><polyline points="20,6 9,17 4,12"/></svg>
                  Enregistrer
                </button>
              </div>
            </form>
          )}

          {/* Entreprise */}
          {tab === 'company' && (
            <form onSubmit={e => { e.preventDefault(); notify(); }} className="stg-form">
              <div className="stg-section-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                Informations de l'entreprise
              </div>
              <div className="stg-row">
                <div className="stg-field">
                  <label>Nom de l'entreprise</label>
                  <input type="text" value={companyData.company_name} onChange={e => sc('company_name', e.target.value)}/>
                </div>
                <div className="stg-field">
                  <label>Email</label>
                  <input type="email" value={companyData.company_email} onChange={e => sc('company_email', e.target.value)}/>
                </div>
              </div>
              <div className="stg-row">
                <div className="stg-field">
                  <label>Téléphone</label>
                  <input type="text" value={companyData.company_phone} onChange={e => sc('company_phone', e.target.value)}/>
                </div>
                <div className="stg-field">
                  <label>Horaires de travail</label>
                  <input type="text" value={companyData.working_hours} onChange={e => sc('working_hours', e.target.value)}/>
                </div>
              </div>
              <div className="stg-field">
                <label>Adresse</label>
                <textarea rows="2" value={companyData.company_address} onChange={e => sc('company_address', e.target.value)}/>
              </div>
              <div className="stg-field stg-field-sm">
                <label>Jours de congé annuel</label>
                <input type="number" value={companyData.annual_leave_days} onChange={e => sc('annual_leave_days', e.target.value)}/>
              </div>
              <div className="stg-footer">
                <button type="submit" className="stg-btn-save">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><polyline points="20,6 9,17 4,12"/></svg>
                  Enregistrer
                </button>
              </div>
            </form>
          )}

          {/* Système */}
          {tab === 'system' && (
            <form onSubmit={e => { e.preventDefault(); notify(); }} className="stg-form">
              <div className="stg-section-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
                Configuration système
              </div>
              <div className="stg-row">
                <div className="stg-field">
                  <label>Fuseau horaire</label>
                  <select value={systemData.timezone} onChange={e => ss('timezone', e.target.value)}>
                    <option value="Africa/Casablanca">Africa/Casablanca (GMT+1)</option>
                    <option value="Europe/Paris">Europe/Paris (GMT+1)</option>
                    <option value="UTC">UTC (GMT+0)</option>
                  </select>
                </div>
                <div className="stg-field">
                  <label>Format de date</label>
                  <select value={systemData.date_format} onChange={e => ss('date_format', e.target.value)}>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>

              <div className="stg-divider">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                Notifications
              </div>
              <div className="stg-toggle-row">
                <div className="stg-toggle-info">
                  <span>Activer les notifications</span>
                  <small>Recevoir des alertes dans l'application</small>
                </div>
                <label className="stg-toggle">
                  <input type="checkbox" checked={systemData.notifications_enabled} onChange={e => ss('notifications_enabled', e.target.checked)}/>
                  <span className="stg-toggle-slider"></span>
                </label>
              </div>
              <div className="stg-toggle-row">
                <div className="stg-toggle-info">
                  <span>Notifications par email</span>
                  <small>Recevoir des alertes par email</small>
                </div>
                <label className="stg-toggle">
                  <input type="checkbox" checked={systemData.email_notifications} onChange={e => ss('email_notifications', e.target.checked)}/>
                  <span className="stg-toggle-slider"></span>
                </label>
              </div>
              <div className="stg-footer">
                <button type="submit" className="stg-btn-save">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><polyline points="20,6 9,17 4,12"/></svg>
                  Enregistrer
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default Settings;
