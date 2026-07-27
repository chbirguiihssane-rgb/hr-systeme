import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../../config/axios';
import './MyLeaves.css';

const STATUS = {
  pending:  { label: 'En attente', cls: 'status-pending' },
  approved: { label: 'Approuvé',   cls: 'status-approved' },
  rejected: { label: 'Rejeté',     cls: 'status-rejected' },
};

const LeaveIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const MyLeaves = () => {
  const navigate = useNavigate();
  const [leaves, setLeaves]           = useState([]);
  const [remainingDays, setRemaining] = useState(30);
  const [showModal, setShowModal]     = useState(false);
  const [selected, setSelected]       = useState(null);

  useEffect(() => { fetchLeaves(); }, []);

  const fetchLeaves = async () => {
    try {
      const profileRes = await axiosInstance.get('/user/employee-profile');
      const myId = profileRes.data.employee.id;
      const r = await axiosInstance.get('/leaves');
      const mine = r.data.filter(l => l.employee_id === myId);
      setLeaves(mine);
      const used = mine.filter(l => l.status === 'approved').reduce((s, l) => s + (l.days || 0), 0);
      setRemaining(Math.max(0, 30 - used));
    } catch (e) { console.error(e); }
  };

  return (
    <div className="emp-page emp-space-page">
      <div className="emp-space-header">
        <div>
          <h1 className="emp-space-title">Mes Congés</h1>
          <p className="emp-space-sub">Historique de vos demandes de congé</p>
        </div>
        <button className="emp-btn-add" onClick={() => navigate('/employee/leaves/create')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nouvelle demande
        </button>
      </div>

      {/* Balance */}
      <div className="emp-balance-card">
        <div className="emp-balance-item"><span className="emp-balance-label">Disponibles</span><span className="emp-balance-value">{remainingDays} j</span></div>
        <div className="emp-balance-divider" />
        <div className="emp-balance-item"><span className="emp-balance-label">Utilisés</span><span className="emp-balance-value">{30 - remainingDays} j</span></div>
        <div className="emp-balance-divider" />
        <div className="emp-balance-item"><span className="emp-balance-label">Total annuel</span><span className="emp-balance-value">30 j</span></div>
      </div>

      <div className="emp-cards-grid">
        {leaves.length === 0 ? (
          <div className="emp-empty" style={{ gridColumn: '1/-1' }}>
            <LeaveIcon />
            <p>Aucune demande de congé</p>
          </div>
        ) : leaves.map(l => {
          const s = STATUS[l.status] || STATUS.pending;
          return (
            <div key={l.id} className="emp-item-card">
              <div className="emp-item-card-top" style={{ background: '#f8fafc' }}>
                <div style={{ color: '#e8533a' }}><LeaveIcon /></div>
                <span className={`emp-status-badge ${s.cls}`}>{s.label}</span>
              </div>
              <div className="emp-item-card-body">
                <div className="emp-item-card-title">{l.type}</div>
                <div className="emp-info-row">
                  <span className="emp-info-key"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>Début</span>
                  <span className="emp-info-val">{new Date(l.start_date).toLocaleDateString('fr-FR')}</span>
                </div>
                <div className="emp-info-row">
                  <span className="emp-info-key"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>Fin</span>
                  <span className="emp-info-val">{new Date(l.end_date).toLocaleDateString('fr-FR')}</span>
                </div>
                <div className="emp-info-row">
                  <span className="emp-info-key"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>Durée</span>
                  <span className="emp-days-chip">{l.days} jour{l.days > 1 ? 's' : ''}</span>
                </div>
                <button className="emp-btn-cancel" style={{ width: '100%', marginTop: 12, justifyContent: 'center' }} onClick={() => { setSelected(l); setShowModal(true); }}>
                  Voir détails
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail Modal */}
      {showModal && selected && (
        <div className="emp-overlay" onClick={() => setShowModal(false)}>
          <div className="emp-modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
            <div className="emp-modal-head">
              <h3>Détails de la demande</h3>
              <button className="emp-modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="emp-modal-body" style={{ padding: '20px 24px' }}>
              {[
                ['Type', selected.type],
                ['Début', new Date(selected.start_date).toLocaleDateString('fr-FR')],
                ['Fin', new Date(selected.end_date).toLocaleDateString('fr-FR')],
                ['Durée', `${selected.days} jour(s)`],
                ['Raison', selected.reason || 'Non spécifiée'],
                ['Statut', (STATUS[selected.status] || STATUS.pending).label],
                ...(selected.admin_comment ? [['Commentaire', selected.admin_comment]] : []),
              ].map(([k, v]) => (
                <div key={k} className="emp-info-row" style={{ padding: '10px 0' }}>
                  <span style={{ color: '#aaa', fontSize: 12, fontWeight: 600 }}>{k}</span>
                  <span style={{ fontWeight: 600, color: '#1a1a4e', fontSize: 13 }}>{v}</span>
                </div>
              ))}
            </div>
            <div className="emp-modal-foot" style={{ justifyContent: 'flex-end', padding: '12px 24px 20px' }}>
              <button className="emp-btn-cancel" onClick={() => setShowModal(false)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyLeaves;
