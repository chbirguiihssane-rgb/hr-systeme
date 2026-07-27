import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../config/axios';
import './Profile.css';

const API = 'http://localhost:8000';

const Profile = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ employees: 0, departments: 0 });
  const [success, setSuccess] = useState('');
  const [error, setError]   = useState('');
  const [tab, setTab]       = useState('info'); // 'info' | 'password'
  const [profileData, setProfileData] = useState({
    name: '', email: '', phone: '', address: '', birth_date: '',
    current_password: '', new_password: '', confirm_password: '',
  });

  useEffect(() => { fetchUserData(); fetchStats(); }, []);

  const fetchUserData = async () => {
    try {
      const r = await axiosInstance.get('/user');
      setProfileData(p => ({
        ...p,
        name: r.data.name || '',
        email: r.data.email || '',
        phone: r.data.phone || '',
        address: r.data.address || '',
        birth_date: r.data.birth_date || '',
      }));
    } catch(e) {}
  };

  const fetchStats = async () => {
    try {
      if (user?.role === 'admin') {
        const [eR, dR] = await Promise.all([
          axiosInstance.get('/employees'),
          axiosInstance.get('/departments'),
        ]);
        setStats({ employees: eR.data.length, departments: dR.data.length });
      } else if (user?.role === 'manager') {
        const r = await axiosInstance.get('/manager/stats');
        setStats({ employees: r.data.total_employees, departments: 1 });
      }
    } catch(e) {}
  };

  const set = (field, val) => setProfileData(p => ({ ...p, [field]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (tab === 'password') {
      if (profileData.new_password !== profileData.confirm_password) {
        setError('Les mots de passe ne correspondent pas'); return;
      }
      if (profileData.new_password.length < 8) {
        setError('Minimum 8 caractères'); return;
      }
    }
    try {
      const data = { name: profileData.name, email: profileData.email, phone: profileData.phone, address: profileData.address, birth_date: profileData.birth_date };
      if (tab === 'password' && profileData.new_password) {
        data.password = profileData.new_password;
        data.current_password = profileData.current_password;
      }
      const r = await axiosInstance.put('/user/profile', data);
      const cur = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...cur, name: r.data.user.name, email: r.data.user.email }));
      setSuccess('Profil mis à jour avec succès');
      setProfileData(p => ({ ...p, current_password: '', new_password: '', confirm_password: '' }));
      setTimeout(() => setSuccess(''), 3000);
    } catch(e) {
      setError(e.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  };

  const roleLabel = user?.role === 'admin' ? 'Administrateur' : user?.role === 'manager' ? 'Manager' : 'Employé';
  const initials  = profileData.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div className="prf-page">
      {/* Header banner */}
      <div className="prf-banner">
        <div className="prf-banner-inner">
          <div className="prf-avatar">
            {user?.photo
              ? <img src={`${API}${user.photo}`} alt={profileData.name} />
              : <span>{initials}</span>}
          </div>
          <div className="prf-banner-info">
            <h1>{profileData.name || 'Utilisateur'}</h1>
            <span className="prf-role-badge">{roleLabel}</span>
          </div>
        </div>
        {(user?.role === 'admin' || user?.role === 'manager') && (
          <div className="prf-stats">
            <div className="prf-stat">
              <strong>{stats.employees}</strong>
              <span>{user?.role === 'admin' ? 'Employés' : 'Mon équipe'}</span>
            </div>
            <div className="prf-stat-div"></div>
            <div className="prf-stat">
              <strong>{stats.departments}</strong>
              <span>{user?.role === 'admin' ? 'Départements' : 'Département'}</span>
            </div>
          </div>
        )}
      </div>

      <div className="prf-body">
        {/* Sidebar info card */}
        <div className="prf-sidebar">
          <div className="prf-info-card">
            <h3>Informations</h3>
            <div className="prf-info-item">
              <span className="prf-info-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              </span>
              <div>
                <div className="prf-info-label">Email</div>
                <div className="prf-info-val">{profileData.email || '—'}</div>
              </div>
            </div>
            <div className="prf-info-item">
              <span className="prf-info-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </span>
              <div>
                <div className="prf-info-label">Téléphone</div>
                <div className="prf-info-val">{profileData.phone || '—'}</div>
              </div>
            </div>
            <div className="prf-info-item">
              <span className="prf-info-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </span>
              <div>
                <div className="prf-info-label">Adresse</div>
                <div className="prf-info-val">{profileData.address || '—'}</div>
              </div>
            </div>
            <div className="prf-info-item">
              <span className="prf-info-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </span>
              <div>
                <div className="prf-info-label">Date de naissance</div>
                <div className="prf-info-val">{profileData.birth_date ? new Date(profileData.birth_date).toLocaleDateString('fr-FR') : '—'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main form */}
        <div className="prf-main">
          <div className="prf-tabs">
            <button className={`prf-tab ${tab==='info' ? 'active':''}`} onClick={()=>setTab('info')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Informations
            </button>
            <button className={`prf-tab ${tab==='password' ? 'active':''}`} onClick={()=>setTab('password')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Mot de passe
            </button>
          </div>

          {success && (
            <div className="prf-alert prf-alert-ok">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16"><polyline points="20,6 9,17 4,12"/></svg>
              {success}
            </div>
          )}
          {error && (
            <div className="prf-alert prf-alert-err">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="prf-form">
            {tab === 'info' && (
              <>
                <div className="prf-form-row">
                  <div className="prf-field">
                    <label>Nom complet</label>
                    <input type="text" value={profileData.name} onChange={e=>set('name',e.target.value)} placeholder="Votre nom complet"/>
                  </div>
                  <div className="prf-field">
                    <label>Email</label>
                    <input type="email" value={profileData.email} onChange={e=>set('email',e.target.value)} placeholder="votre@email.com"/>
                  </div>
                </div>
                <div className="prf-form-row">
                  <div className="prf-field">
                    <label>Téléphone</label>
                    <input type="text" value={profileData.phone} onChange={e=>set('phone',e.target.value)} placeholder="0600000000"/>
                  </div>
                  <div className="prf-field">
                    <label>Date de naissance</label>
                    <input type="date" value={profileData.birth_date} onChange={e=>set('birth_date',e.target.value)}/>
                  </div>
                </div>
                <div className="prf-field">
                  <label>Adresse</label>
                  <textarea rows="2" value={profileData.address} onChange={e=>set('address',e.target.value)} placeholder="Votre adresse complète"/>
                </div>
              </>
            )}

            {tab === 'password' && (
              <>
                <div className="prf-field">
                  <label>Mot de passe actuel</label>
                  <input type="password" value={profileData.current_password} onChange={e=>set('current_password',e.target.value)} placeholder="••••••••"/>
                </div>
                <div className="prf-form-row">
                  <div className="prf-field">
                    <label>Nouveau mot de passe</label>
                    <input type="password" value={profileData.new_password} onChange={e=>set('new_password',e.target.value)} placeholder="••••••••"/>
                  </div>
                  <div className="prf-field">
                    <label>Confirmer</label>
                    <input type="password" value={profileData.confirm_password} onChange={e=>set('confirm_password',e.target.value)} placeholder="••••••••"/>
                  </div>
                </div>
              </>
            )}

            <div className="prf-form-footer">
              <button type="submit" className="prf-btn-save">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><polyline points="20,6 9,17 4,12"/></svg>
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
