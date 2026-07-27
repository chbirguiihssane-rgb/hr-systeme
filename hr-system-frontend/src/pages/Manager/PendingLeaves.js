import { useState, useEffect } from 'react';
import axiosInstance from '../../config/axios';
import './manager-shared.css';

const COLORS = ['#e8533a','#3b82f6','#22c55e','#f97316','#a855f7','#14b8a6'];

const statusBadge = (s) => {
  if (s === 'pending')  return { text: 'En attente', cls: 'mgr-badge-pending' };
  if (s === 'approved') return { text: 'Approuve',   cls: 'mgr-badge-approved' };
  if (s === 'issued')   return { text: 'Delivre',    cls: 'mgr-badge-issued' };
  return { text: 'Rejete', cls: 'mgr-badge-rejected' };
};

const PendingLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [tab, setTab] = useState('leaves'); // 'leaves', 'certificates', 'history'
  const [modal, setModal] = useState(null); // { item, action }
  const [comment, setComment] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = () => {
    axiosInstance.get('/manager/leaves').then(r => setLeaves(r.data.leaves || [])).catch(() => {});
    axiosInstance.get('/manager/certificates').then(r => setCertificates(r.data.certificates || [])).catch(() => {});
  };

  const handleSubmit = async () => {
    try {
      const isLeave = tab === 'leaves' || (tab === 'history' && modal.item.start_date);
      if (isLeave) {
        await axiosInstance.patch('/manager/leaves/' + modal.item.id + '/status', {
          status: modal.action, admin_comment: comment
        });
      } else {
        await axiosInstance.patch('/manager/certificates/' + modal.item.id + '/status', {
          status: modal.action === 'approved' ? 'issued' : 'rejected', notes: comment
        });
      }
      setModal(null);
      fetchAll();
    } catch (e) { console.error(e); }
  };

  const pendingLeaves = leaves.filter(l => l.status === 'pending');
  const pendingCerts  = certificates.filter(c => c.status === 'pending');
  const historyItems = [
    ...leaves.filter(l => l.status !== 'pending'),
    ...certificates.filter(c => c.status !== 'pending')
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  let items = [];
  if (tab === 'leaves') items = pendingLeaves;
  else if (tab === 'certificates') items = pendingCerts;
  else items = historyItems;

  return (
    <div className="manager-page">
      <div className="manager-page-header">
        <div>
          <h1 className="manager-page-title">{tab === 'history' ? 'Historique des demandes' : 'Demandes en attente'}</h1>
          <p className="manager-page-sub">{tab === 'history' ? 'Consultez les demandes traitees' : 'Gerez les demandes de votre equipe'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mgr-tabs">
        <button className={'mgr-tab-btn' + (tab === 'leaves' ? ' active' : '')} onClick={() => setTab('leaves')}>
          Congés {pendingLeaves.length > 0 && <span className="mgr-tab-badge">{pendingLeaves.length}</span>}
        </button>
        <button className={'mgr-tab-btn' + (tab === 'certificates' ? ' active' : '')} onClick={() => setTab('certificates')}>
          Certificats {pendingCerts.length > 0 && <span className="mgr-tab-badge">{pendingCerts.length}</span>}
        </button>
        <button className={'mgr-tab-btn' + (tab === 'history' ? ' active' : '')} onClick={() => setTab('history')}>
          Historique
        </button>
      </div>

      {/* Table */}
      {items.length === 0 ? (
        <div className="mgr-card">
          <div className="mgr-empty">
            Aucune demande {tab === 'history' ? 'dans l\'historique' : 'en attente'}
          </div>
        </div>
      ) : (
        <div className="mgr-table-wrap">
          <table className="mgr-table">
            <thead>
              <tr>
                <th>Employe</th>
                <th>Type</th>
                <th>Details</th>
                <th>Raison</th>
                <th>Statut</th>
                {tab !== 'history' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => {
                const name = item.employee ? item.employee.first_name + ' ' + item.employee.last_name : (item.user ? item.user.name + ' (Moi)' : '--');
                const s = statusBadge(item.status);
                const isLeave = !!item.start_date;
                return (
                  <tr key={item.id + (isLeave ? '-l' : '-c')}>
                    <td>
                      <div>
                        <div style={{ fontWeight:600, color:'#1a1a4e', fontSize:13 }}>{name}</div>
                        <div style={{ fontSize:11, color:'#aaa' }}>{item.employee?.position?.title || 'Manager'}</div>
                      </div>
                    </td>
                    <td>
                      <div>
                        <div style={{ fontSize:12, fontWeight:500, color: '#888' }}>{isLeave ? 'Congé' : 'Certificat'}</div>
                        <div style={{ fontSize:13, fontWeight:600 }}>{item.type}</div>
                      </div>
                    </td>
                    <td>
                      {isLeave ? (
                        <div style={{ fontSize:12 }}>
                          {new Date(item.start_date).toLocaleDateString('fr-FR')} → {new Date(item.end_date).toLocaleDateString('fr-FR')}<br/>
                          <span style={{ color:'#888' }}>{item.days} jours</span>
                        </div>
                      ) : (
                        <div style={{ fontSize:12 }}>
                          Demandé le {new Date(item.created_at).toLocaleDateString('fr-FR')}
                        </div>
                      )}
                    </td>
                    <td style={{ maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:12 }}>
                      {item.reason || item.purpose || '--'}
                    </td>
                    <td><span className={'mgr-badge ' + s.cls}>{s.text}</span></td>
                    {tab !== 'history' && (
                      <td>
                        <div className="mgr-tbl-actions">
                          <button className="mgr-tbl-btn approve" title="Approuver"
                            onClick={() => { setModal({ item, action:'approved' }); setComment(''); }}>✓</button>
                          <button className="mgr-tbl-btn reject" title="Rejeter"
                            onClick={() => { setModal({ item, action:'rejected' }); setComment(''); }}>✗</button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Confirm modal */}
      {modal && (
        <div className="mgr-modal-overlay" onClick={() => setModal(null)}>
          <div className="mgr-modal" onClick={e => e.stopPropagation()}>
            <div className="mgr-modal-header">
              <h3>{modal.action === 'approved' ? 'Approuver' : 'Rejeter'} la demande</h3>
              <button className="mgr-modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <div className="mgr-modal-body">
              <div className="mgr-form">
                <div className="mgr-field">
                  <label>Commentaire (optionnel)</label>
                  <textarea rows={3} value={comment} onChange={e => setComment(e.target.value)}
                    placeholder="Ajoutez un commentaire..." />
                </div>
              </div>
            </div>
            <div className="mgr-modal-footer">
              <button className="btn-mgr-secondary" onClick={() => setModal(null)}>Annuler</button>
              <button className="btn-mgr-primary"
                style={{ background: modal.action === 'approved' ? '#22c55e' : '#e8533a' }}
                onClick={handleSubmit}>
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingLeaves;
