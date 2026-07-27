import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../config/axios';
import './MyCertificates.css';

const STATUS = {
  pending:  { label: 'En attente', cls: 'status-pending' },
  issued:   { label: 'Délivré',    cls: 'status-issued' },
  rejected: { label: 'Rejeté',     cls: 'status-rejected' },
};

const CertIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14,2 14,8 20,8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
);

const MyCertificates = () => {
  const navigate = useNavigate();
  const [certs, setCerts]         = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected]   = useState(null);

  useEffect(() => { fetchCerts(); }, []);

  const fetchCerts = async () => {
    try {
      const profileRes = await axiosInstance.get('/user/employee-profile');
      const myId = profileRes.data.employee.id;
      const r = await axiosInstance.get('/certificates');
      setCerts(r.data.filter(c => c.employee_id === myId));
    } catch (e) { console.error(e); }
  };

  return (
    <div className="emp-page emp-space-page">
      <div className="emp-space-header">
        <div>
          <h1 className="emp-space-title">Mes Certificats</h1>
          <p className="emp-space-sub">{certs.length} certificat{certs.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="emp-btn-add" onClick={() => navigate('/employee/certificates/create')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nouvelle demande
        </button>
      </div>

      <div className="emp-cards-grid">
        {certs.length === 0 ? (
          <div className="emp-empty" style={{ gridColumn: '1/-1' }}>
            <CertIcon />
            <p>Aucun certificat</p>
          </div>
        ) : certs.map(c => {
          const s = STATUS[c.status] || STATUS.pending;
          return (
            <div key={c.id} className="emp-item-card">
              <div className="emp-item-card-top" style={{ background: '#f8fafc' }}>
                <div style={{ color: '#a855f7' }}><CertIcon /></div>
                <span className={`emp-status-badge ${s.cls}`}>{s.label}</span>
              </div>
              <div className="emp-item-card-body">
                <div className="emp-item-card-title">{c.type}</div>
                <div className="emp-info-row">
                  <span className="emp-info-key"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>Demandé le</span>
                  <span className="emp-info-val">{new Date(c.request_date).toLocaleDateString('fr-FR')}</span>
                </div>
                {c.issue_date && (
                  <div className="emp-info-row">
                    <span className="emp-info-key"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>Délivré le</span>
                    <span className="emp-info-val">{new Date(c.issue_date).toLocaleDateString('fr-FR')}</span>
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button className="emp-btn-cancel" style={{ flex: 1, justifyContent: 'center' }} onClick={() => { setSelected(c); setShowModal(true); }}>
                    Détails
                  </button>
                  {c.status === 'issued' && (
                    <button className="emp-btn-ok" style={{ flex: 1, justifyContent: 'center', background: '#16a34a' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      Télécharger
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail Modal */}
      {showModal && selected && (
        <div className="emp-overlay" onClick={() => setShowModal(false)}>
          <div className="emp-modal" style={{ maxWidth: 440 }} onClick={e => e.stopPropagation()}>
            <div className="emp-modal-head">
              <h3>Détails du certificat</h3>
              <button className="emp-modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="emp-modal-body" style={{ padding: '20px 24px' }}>
              {[
                ['Type', selected.type],
                ['Demandé le', new Date(selected.request_date).toLocaleDateString('fr-FR')],
                ...(selected.issue_date ? [['Délivré le', new Date(selected.issue_date).toLocaleDateString('fr-FR')]] : []),
                ['Statut', (STATUS[selected.status] || STATUS.pending).label],
                ...(selected.notes ? [['Notes', selected.notes]] : []),
              ].map(([k, v]) => (
                <div key={k} className="emp-info-row" style={{ padding: '10px 0' }}>
                  <span style={{ color: '#aaa', fontSize: 12, fontWeight: 600 }}>{k}</span>
                  <span style={{ fontWeight: 600, color: '#1a1a4e', fontSize: 13 }}>{v}</span>
                </div>
              ))}
            </div>
            <div className="emp-modal-foot" style={{ justifyContent: 'flex-end', padding: '12px 24px 20px' }}>
              <button className="emp-btn-cancel" onClick={() => setShowModal(false)}>Fermer</button>
              {selected.status === 'issued' && (
                <button className="emp-btn-ok" style={{ background: '#16a34a' }}>Télécharger</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCertificates;
