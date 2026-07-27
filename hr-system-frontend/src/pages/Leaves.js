import { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './Leaves.css';

const Leaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [current, setCurrent] = useState({ employee_id: '', type: '', start_date: '', end_date: '', days: '', reason: '' });
  const [statusUpdate, setStatusUpdate] = useState({ id: null, status: '', admin_comment: '' });

  useEffect(() => {
    fetchLeaves();
    axiosInstance.get('/employees').then(r => setEmployees(r.data)).catch(() => {});
  }, []);

  const fetchLeaves = () => axiosInstance.get('/leaves').then(r => setLeaves(r.data)).catch(() => {});

  const filtered = leaves.filter(l => {
    const name = `${l.employee?.first_name || ''} ${l.employee?.last_name || ''}`.toLowerCase();
    const matchSearch = name.includes(search.toLowerCase()) || (l.type || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || l.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const calcDays = (start, end) => {
    if (!start || !end) return '';
    const s = new Date(start), e = new Date(end);
    if (e < s) return '';
    return Math.ceil(Math.abs(e - s) / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    try {
      const data = { ...current, days: current.days || calcDays(current.start_date, current.end_date) };
      if (editMode) await axiosInstance.put(`/leaves/${data.id}`, data);
      else await axiosInstance.post('/leaves', data);
      fetchLeaves(); handleClose();
    } catch (err) { alert('Erreur: ' + (err.response?.data?.message || err.message)); }
  };

  const handleClose = () => { setShowModal(false); setEditMode(false); setCurrent({ employee_id: '', type: '', start_date: '', end_date: '', days: '', reason: '' }); };

  const handleQuickAction = (id, action) => { setPendingAction({ id, action }); setShowConfirmModal(true); };

  const confirmAction = async () => {
    try {
      await axiosInstance.patch(`/leaves/${pendingAction.id}/status`, { status: pendingAction.action, admin_comment: pendingAction.action === 'approved' ? 'Approuvé' : 'Rejeté' });
      fetchLeaves(); setShowDetailsModal(false); setShowConfirmModal(false); setPendingAction(null);
    } catch {}
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.patch(`/leaves/${statusUpdate.id}/status`, { status: statusUpdate.status, admin_comment: statusUpdate.admin_comment });
      fetchLeaves(); setShowStatusModal(false);
    } catch {}
  };

  const statusLabel = (s) => ({ pending: 'En attente', approved: 'Approuvé', rejected: 'Rejeté' }[s] || s);
  const statusCls = (s) => ({ pending: 'status-pending', approved: 'status-approved', rejected: 'status-rejected' }[s] || '');
  const LeaveIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="#e8533a" strokeWidth="1.8" width="16" height="16"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1 className="admin-page-title">Gestion des Congés</h1>
        <button className="emp-btn-add" onClick={() => setShowModal(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Ajouter un congé
        </button>
      </div>

      <div className="admin-filters">
        <div className="admin-search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="admin-filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="approved">Approuvé</option>
          <option value="rejected">Rejeté</option>
        </select>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Employé</th>
              <th>Type</th>
              <th>Début</th>
              <th>Fin</th>
              <th>Durée</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7}><div className="admin-empty"><LeaveIcon />Aucun congé trouvé</div></td></tr>
            ) : filtered.map(leave => (
              <tr key={leave.id}>
                <td><strong>{leave.employee?.first_name} {leave.employee?.last_name}</strong></td>
                <td><LeaveIcon /> {leave.type}</td>
                <td>{leave.start_date ? new Date(leave.start_date).toLocaleDateString('fr-FR') : '—'}</td>
                <td>{leave.end_date ? new Date(leave.end_date).toLocaleDateString('fr-FR') : '—'}</td>
                <td>{leave.days} j</td>
                <td>
                  <span className={`status-badge ${statusCls(leave.status)}`} style={{ cursor: 'pointer' }} onClick={() => { setStatusUpdate({ id: leave.id, status: leave.status, admin_comment: leave.admin_comment || '' }); setShowStatusModal(true); }}>
                    {statusLabel(leave.status)}
                  </span>
                </td>
                <td>
                  <div className="tbl-actions">
                    <button className="tbl-btn" onClick={() => { setSelectedLeave(leave); setShowDetailsModal(true); }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                    {leave.status === 'pending' && <>
                      <button className="tbl-btn success" onClick={() => handleQuickAction(leave.id, 'approved')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14"><polyline points="20,6 9,17 4,12"/></svg>
                      </button>
                      <button className="tbl-btn danger" onClick={() => handleQuickAction(leave.id, 'rejected')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    </>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="admin-pagination"><span>{filtered.length} résultat(s)</span></div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedLeave && (
        <div className="admin-modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Détails du congé</h3>
              <button className="admin-modal-close" onClick={() => setShowDetailsModal(false)}>×</button>
            </div>
            <div className="admin-modal-body">
              {[
                ['Employé', `${selectedLeave.employee?.first_name} ${selectedLeave.employee?.last_name}`],
                ['Type', selectedLeave.type],
                ['Période', `${new Date(selectedLeave.start_date).toLocaleDateString('fr-FR')} → ${new Date(selectedLeave.end_date).toLocaleDateString('fr-FR')}`],
                ['Durée', `${selectedLeave.days} jour(s)`],
                ['Raison', selectedLeave.reason || '—'],
              ].map(([label, val]) => (
                <div key={label} style={{ marginBottom: 14 }}>
                  <p style={{ fontSize: 12, color: '#888', margin: '0 0 3px' }}>{label}</p>
                  <p style={{ fontWeight: 600, margin: 0 }}>{val}</p>
                </div>
              ))}
              <div style={{ marginBottom: 14 }}>
                <p style={{ fontSize: 12, color: '#888', margin: '0 0 3px' }}>Statut</p>
                <span className={`status-badge ${statusCls(selectedLeave.status)}`}>{statusLabel(selectedLeave.status)}</span>
              </div>
              {selectedLeave.status === 'pending' && (
                <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                  <button className="btn-admin-primary" style={{ flex: 1 }} onClick={() => handleQuickAction(selectedLeave.id, 'approved')}>✓ Accepter</button>
                  <button className="btn-admin-secondary" style={{ flex: 1, color: '#e8533a', borderColor: '#e8533a' }} onClick={() => handleQuickAction(selectedLeave.id, 'rejected')}>✕ Refuser</button>
                </div>
              )}
            </div>
            <div className="admin-modal-footer">
              <button className="btn-admin-secondary" onClick={() => setShowDetailsModal(false)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* Status Modal */}
      {showStatusModal && (
        <div className="admin-modal-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Modifier le statut</h3>
              <button className="admin-modal-close" onClick={() => setShowStatusModal(false)}>×</button>
            </div>
            <div className="admin-modal-body">
              <form onSubmit={handleStatusSubmit} className="admin-form">
                <div className="admin-field"><label>Statut</label>
                  <select value={statusUpdate.status} onChange={e => setStatusUpdate({...statusUpdate, status: e.target.value})} required>
                    <option value="pending">En attente</option>
                    <option value="approved">Approuvé</option>
                    <option value="rejected">Rejeté</option>
                  </select>
                </div>
                <div className="admin-field"><label>Commentaire</label><textarea rows={3} value={statusUpdate.admin_comment} onChange={e => setStatusUpdate({...statusUpdate, admin_comment: e.target.value})} placeholder="Commentaire optionnel..." /></div>
                <div className="admin-modal-footer" style={{ padding: '12px 0 0', border: 'none' }}>
                  <button type="button" className="btn-admin-secondary" onClick={() => setShowStatusModal(false)}>Annuler</button>
                  <button type="submit" className="btn-admin-primary">Enregistrer</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
      {showConfirmModal && (
        <div className="admin-modal-overlay" onClick={() => setShowConfirmModal(false)}>
          <div className="admin-modal admin-confirm-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-body" style={{ padding: '32px 24px', textAlign: 'center' }}>
              <div className="admin-confirm-icon">
                {pendingAction?.action === 'approved'
                  ? <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" width="32" height="32"><polyline points="20,6 9,17 4,12"/></svg>
                  : <svg viewBox="0 0 24 24" fill="none" stroke="#e8533a" strokeWidth="2.5" width="32" height="32"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                }
              </div>
              <h4>Confirmer</h4>
              <p>{pendingAction?.action === 'approved' ? 'Approuver ce congé ?' : 'Refuser ce congé ?'}</p>
            </div>
            <div className="admin-modal-footer" style={{ justifyContent: 'center' }}>
              <button className="btn-admin-secondary" onClick={() => setShowConfirmModal(false)}>Annuler</button>
              <button className="btn-admin-primary" onClick={confirmAction}>Confirmer</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="admin-modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="admin-modal admin-confirm-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-body" style={{ padding: '32px 24px', textAlign: 'center' }}>
              <div className="admin-confirm-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="#e8533a" strokeWidth="2" width="32" height="32"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/></svg>
              </div>
              <h4>Supprimer ce congé ?</h4>
              <p>Cette action est irréversible.</p>
            </div>
            <div className="admin-modal-footer" style={{ justifyContent: 'center' }}>
              <button className="btn-admin-secondary" onClick={() => setShowDeleteModal(false)}>Annuler</button>
              <button className="btn-admin-primary" style={{ background: '#e8533a' }} onClick={async () => { 
                try {
                  await axiosInstance.delete(`/leaves/${deleteId}`); 
                  fetchLeaves(); 
                  setShowDeleteModal(false); 
                } catch (err) {
                  alert('Erreur lors de la suppression: ' + (err.response?.data?.message || err.message));
                }
              }}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={handleClose}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editMode ? 'Modifier' : 'Ajouter'} un congé</h3>
              <button className="admin-modal-close" onClick={handleClose}>×</button>
            </div>
            <div className="admin-modal-body">
              <form onSubmit={handleSubmit} className="admin-form">
                <div className="admin-field"><label>Employé *</label>
                  <select value={current.employee_id} onChange={e => setCurrent({...current, employee_id: e.target.value})} required>
                    <option value="">Sélectionner</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
                  </select>
                </div>
                <div className="admin-field"><label>Type *</label>
                  <input type="text" value={current.type} onChange={e => setCurrent({...current, type: e.target.value})} placeholder="Ex: Congé annuel, Maladie..." required />
                </div>
                <div className="admin-form-row">
                  <div className="admin-field"><label>Date début *</label>
                    <input type="date" value={current.start_date} onChange={e => { const v = e.target.value; setCurrent(p => ({...p, start_date: v, days: calcDays(v, p.end_date)})); }} required />
                  </div>
                  <div className="admin-field"><label>Date fin *</label>
                    <input type="date" value={current.end_date} onChange={e => { const v = e.target.value; setCurrent(p => ({...p, end_date: v, days: calcDays(p.start_date, v)})); }} required />
                  </div>
                </div>
                <div className="admin-field"><label>Nombre de jours</label><input type="number" value={current.days} readOnly style={{ background: '#f8f9fc' }} /></div>
                <div className="admin-field"><label>Raison</label><textarea rows={3} value={current.reason} onChange={e => setCurrent({...current, reason: e.target.value})} placeholder="Raison..." /></div>
                <div className="admin-modal-footer" style={{ padding: '12px 0 0', border: 'none' }}>
                  <button type="button" className="btn-admin-secondary" onClick={handleClose}>Annuler</button>
                  <button type="submit" className="btn-admin-primary">{editMode ? 'Modifier' : 'Ajouter'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaves;
