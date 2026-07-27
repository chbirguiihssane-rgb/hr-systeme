import { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './Positions.css';

const COLORS = ['#e8533a','#3b82f6','#22c55e','#a855f7','#14b8a6','#f97316','#eab308'];
const BG_COLORS = ['#fff1f2','#eff6ff','#f0fdf4','#fdf4ff','#f0fdfa','#fff7ed','#fefce8'];

const POS_ICONS = [
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>,
];

const Positions = () => {
  const [positions, setPositions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [current, setCurrent] = useState({ title: '', description: '', department_id: '' });

  useEffect(() => { fetchPositions(); fetchDepartments(); }, []);

  const fetchPositions = async () => {
    try { const r = await axiosInstance.get('/positions'); setPositions(r.data); }
    catch (e) { console.error(e); }
  };

  const fetchDepartments = async () => {
    try { const r = await axiosInstance.get('/departments'); setDepartments(r.data); }
    catch (e) { console.error(e); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) await axiosInstance.put(`/positions/${current.id}`, current);
      else await axiosInstance.post('/positions', current);
      fetchPositions(); handleClose();
    } catch (e) { console.error(e); }
  };

  const handleClose = () => {
    setShowModal(false); setEditMode(false);
    setCurrent({ title: '', description: '', department_id: '' });
  };

  const confirmDelete = async () => {
    try { await axiosInstance.delete(`/positions/${deleteId}`); fetchPositions(); }
    catch (e) { console.error(e); }
    setShowDeleteModal(false); setDeleteId(null);
  };

  const filtered = positions.filter(p => {
    const matchSearch = `${p.title} ${p.description || ''} ${p.department?.name || ''}`.toLowerCase().includes(search.toLowerCase());
    const matchDept = filterDept ? String(p.department_id) === filterDept : true;
    return matchSearch && matchDept;
  });

  return (
    <div className="emp-page">
      <div className="emp-header">
        <div>
          <h1 className="emp-title">Gestion des Postes</h1>
          <p className="emp-sub">{positions.length} poste{positions.length !== 1 ? 's' : ''} au total</p>
        </div>
        <button className="emp-btn-add" onClick={() => setShowModal(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Ajouter un poste
        </button>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#aaa', pointerEvents: 'none' }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="pos-search" placeholder="Rechercher un poste..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="pos-filter" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          <option value="">Tous les departements</option>
          {departments.map(d => <option key={d.id} value={String(d.id)}>{d.name}</option>)}
        </select>
      </div>

      <div className="pos-grid">
        {filtered.length === 0 ? (
          <div className="emp-empty" style={{ gridColumn: '1/-1' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
            <p>Aucun poste trouvé</p>
          </div>
        ) : filtered.map((pos, i) => (
          <div key={pos.id} className="pos-card">
            <div className="pos-card-top" style={{ background: BG_COLORS[i % BG_COLORS.length] }}>
              <div className="pos-icon-wrap" style={{ color: COLORS[i % COLORS.length] }}>
                {POS_ICONS[i % POS_ICONS.length]}
              </div>
              <span className="pos-emp-pill" style={{ color: COLORS[i % COLORS.length], background: 'rgba(255,255,255,0.85)' }}>
                {pos.employees_count || 0} emp.
              </span>
            </div>
            <div className="pos-card-body">
              <div className="pos-card-title">{pos.title}</div>
              {pos.department && (
                <div className="pos-dept-badge" style={{ color: COLORS[i % COLORS.length], background: BG_COLORS[i % BG_COLORS.length] }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="11" height="11"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                  {pos.department.name}
                </div>
              )}
              <div className="pos-card-desc">{pos.description || 'Aucune description'}</div>
              <div className="pos-card-footer">
                <div className="dept-actions" onClick={e => e.stopPropagation()}>
                  <button className="emp-act-btn" title="Modifier" onClick={() => { setCurrent(pos); setEditMode(true); setShowModal(true); }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button className="emp-act-btn emp-act-del" title="Supprimer" onClick={() => { setDeleteId(pos.id); setShowDeleteModal(true); }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="emp-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="emp-modal emp-modal-sm" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-icon-wrap" style={{ background: '#fff1f2', color: '#e8533a' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/></svg>
            </div>
            <h4 className="emp-modal-sm-title">Supprimer ce poste ?</h4>
            <p className="emp-modal-sm-sub">Cette action est irreversible.</p>
            <div className="emp-modal-foot" style={{ justifyContent: 'center' }}>
              <button className="emp-btn-cancel" onClick={() => setShowDeleteModal(false)}>Annuler</button>
              <button className="emp-btn-ok" style={{ background: '#e8533a' }} onClick={confirmDelete}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="emp-overlay" onClick={handleClose}>
          <div className="emp-modal" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-head">
              <h3>{editMode ? 'Modifier' : 'Ajouter'} un poste</h3>
              <button className="emp-modal-close" onClick={handleClose}>x</button>
            </div>
            <div className="emp-modal-body">
              <form onSubmit={handleSubmit} className="emp-form">
                <div className="emp-form-group">
                  <label>Titre du poste *</label>
                  <input type="text" value={current.title} onChange={e => setCurrent({ ...current, title: e.target.value })} placeholder="Ex: Developpeur, Manager..." required />
                </div>
                <div className="emp-form-group">
                  <label>Departement *</label>
                  <select value={current.department_id} onChange={e => setCurrent({ ...current, department_id: e.target.value })} required>
                    <option value="">Selectionner un departement</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="emp-form-group">
                  <label>Description</label>
                  <textarea rows={3} value={current.description} onChange={e => setCurrent({ ...current, description: e.target.value })} placeholder="Description du poste..." />
                </div>
                <div className="emp-modal-foot" style={{ padding: '12px 0 0', border: 'none' }}>
                  <button type="button" className="emp-btn-cancel" onClick={handleClose}>Annuler</button>
                  <button type="submit" className="emp-btn-ok" style={{ background: '#e8533a' }}>{editMode ? 'Modifier' : 'Ajouter'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Positions;
