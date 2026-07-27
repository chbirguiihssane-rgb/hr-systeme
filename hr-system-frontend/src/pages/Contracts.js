import { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './Contracts.css';

const API = 'http://localhost:8000';

const TYPE_META = {
  CDI:      { icon: '📝', bg: '#eff6ff', color: '#3b82f6' },
  CDD:      { icon: '📄', bg: '#f0fdf4', color: '#22c55e' },
  Stage:    { icon: '🎓', bg: '#fdf4ff', color: '#a855f7' },
  Freelance:{ icon: '💻', bg: '#fff7ed', color: '#f97316' },
  Autre:    { icon: '💼', bg: '#f8fafc', color: '#64748b' },
};

const STATUS_LABELS = { active: 'Actif', expired: 'Expiré', terminated: 'Résilié' };
const STATUS_CLASS  = { active: 'status-active', expired: 'status-expired', terminated: 'status-terminated' };

const EMPTY_CONTRACT = {
  type: '', start_date: '', end_date: '',
  status: 'active',
  signatory_type: 'employee',
  signatory_name: '',
  contract_photo: null,
};

const Contracts = () => {
  const [contracts, setContracts]   = useState([]);
  const [search, setSearch]         = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId]     = useState(null);
  const [editMode, setEditMode]     = useState(false);
  const [current, setCurrent]       = useState(EMPTY_CONTRACT);

  const [photoPreview, setPhotoPreview] = useState(null);

  useEffect(() => { fetchContracts(); }, []);

  const fetchContracts = async () => {
    try { const r = await axiosInstance.get('/contracts'); setContracts(r.data); }
    catch (e) { console.error(e); }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCurrent(p => ({ ...p, contract_photo: file }));
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(current).forEach(([k, v]) => {
        if (k === 'contract_photo') { if (v instanceof File) fd.append(k, v); }
        else if (v !== null && v !== undefined) fd.append(k, v);
      });
      if (editMode) await axiosInstance.post(`/contracts/${current.id}?_method=PUT`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      else await axiosInstance.post('/contracts', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      fetchContracts(); handleClose();
    } catch (e) { console.error(e); }
  };

  const handleClose = () => {
    setShowModal(false); setEditMode(false);
    setCurrent(EMPTY_CONTRACT); setPhotoPreview(null);
  };

  const filtered = contracts.filter(c => {
    const name = `${c.signatory_name || ''} ${c.type}`.toLowerCase();
    const matchSearch = name.includes(search.toLowerCase());
    const matchStatus = filterStatus ? c.status === filterStatus : true;
    return matchSearch && matchStatus;
  });

  const meta = (type) => TYPE_META[type] || TYPE_META['Autre'];

  return (
    <div className="emp-page contracts-page">
      <div className="contracts-header">
        <div>
          <h1 className="contracts-title">Gestion des Contrats</h1>
          <p className="contracts-sub">{contracts.length} contrat{contracts.length !== 1 ? 's' : ''} au total</p>
        </div>
        <button className="emp-btn-add" onClick={() => setShowModal(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Ajouter un contrat
        </button>
      </div>

      <div className="contracts-toolbar">
        <div className="contracts-search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="contracts-search" placeholder="Rechercher un contrat..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="contracts-filter" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="active">Actif</option>
          <option value="expired">Expiré</option>
          <option value="terminated">Résilié</option>
        </select>
      </div>

      <div className="contracts-grid">
        {filtered.length === 0 ? (
          <div className="emp-empty" style={{ gridColumn: '1/-1' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
            <p>Aucun contrat trouvé</p>
          </div>
        ) : filtered.map(c => {
          const m = meta(c.type);
          return (
            <div key={c.id} className="contract-card-new">
              <div style={{ display: 'flex', minHeight: 140 }}>
                {/* Gauche : photo ou icône */}
                <div style={{ width: '50%', flexShrink: 0, background: c.contract_photo ? '#f8fafc' : m.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid #f0f0f0', overflow: 'hidden', borderRadius: '14px 0 0 14px' }}>
                  {c.contract_photo ? (
                    <img
                      src={API + c.contract_photo}
                      alt="contrat"
                      style={{ maxWidth: '100%', maxHeight: 140, objectFit: 'contain' }}
                    />
                  ) : (
                    <div className="contract-type-icon" style={{ background: 'rgba(255,255,255,.75)' }}>{m.icon}</div>
                  )}
                </div>
                {/* Droite : infos */}
                <div style={{ flex: 1, padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <div className="contract-card-type" style={{ marginBottom: 0 }}>{c.type}</div>
                      <span className={`contract-status-badge ${STATUS_CLASS[c.status]}`}>{STATUS_LABELS[c.status]}</span>
                    </div>
                    <div className="contract-info-row">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                      <span>{c.signatory_name || `${c.employee?.first_name || ''} ${c.employee?.last_name || ''}`}</span>
                    </div>
                    <div className="contract-info-row">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      <span style={{ fontSize: 11.5 }}>{new Date(c.start_date).toLocaleDateString('fr-FR')}{c.end_date ? ` → ${new Date(c.end_date).toLocaleDateString('fr-FR')}` : ''}</span>
                    </div>
                  </div>
                  <div className="contract-card-footer" style={{ paddingTop: 8 }}>
                    <button className="emp-act-btn" title="Modifier" onClick={() => { setCurrent(c); setEditMode(true); setShowModal(true); }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button className="emp-act-btn emp-act-del" title="Supprimer" onClick={() => { setDeleteId(c.id); setShowDeleteModal(true); }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2"/></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="emp-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="emp-modal emp-modal-sm" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-icon-wrap" style={{ background: '#fff1f2', color: '#e8533a' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/></svg>
            </div>
            <h4 className="emp-modal-sm-title">Supprimer ce contrat ?</h4>
            <p className="emp-modal-sm-sub">Cette action est irréversible.</p>
            <div className="emp-modal-foot" style={{ justifyContent: 'center' }}>
              <button className="emp-btn-cancel" onClick={() => setShowDeleteModal(false)}>Annuler</button>
              <button className="emp-btn-ok" style={{ background: '#e8533a' }} onClick={async () => { await axiosInstance.delete(`/contracts/${deleteId}`); fetchContracts(); setShowDeleteModal(false); }}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="emp-overlay" onClick={handleClose}>
          <div className="emp-modal" style={{ maxWidth: 580 }} onClick={e => e.stopPropagation()}>
            <div className="emp-modal-head">
              <h3>{editMode ? 'Modifier' : 'Ajouter'} un contrat</h3>
              <button className="emp-modal-close" onClick={handleClose}>×</button>
            </div>
            <div className="emp-modal-body">
              <form onSubmit={handleSubmit} className="emp-form">

                {/* Photo du contrat */}
                <div className="emp-form-group">
                  <label>Photo / Scan du contrat</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    {photoPreview || (current.id && current.contract_photo) ? (
                      <img
                        src={photoPreview || (API + '/uploads/contracts/' + current.contract_photo)}
                        alt="contrat"
                        style={{ width: 72, height: 72, borderRadius: 10, objectFit: 'cover', border: '1.5px solid #e5e7eb', flexShrink: 0 }}
                      />
                    ) : (
                      <div style={{ width: 72, height: 72, borderRadius: 10, background: '#f8fafc', border: '1.5px dashed #d1d5db', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5" width="28" height="28"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
                      </div>
                    )}
                    <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 14px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 13, fontWeight: 600, color: '#555', background: '#fff', transition: 'border-color .15s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = '#e8533a'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                      {photoPreview ? 'Changer' : 'Choisir un fichier'}
                      <input type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={handlePhotoChange} />
                    </label>
                    {photoPreview && (
                      <button type="button" style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}
                        onClick={() => { setPhotoPreview(null); setCurrent(p => ({ ...p, contract_photo: null })); }}>×</button>
                    )}
                  </div>
                </div>

                {/* Toggle Employé / Entreprise */}
                <div className="emp-form-group">
                  <label>Signataire *</label>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    {['employee', 'company'].map(t => (
                      <button
                        key={t} type="button"
                        onClick={() => setCurrent(p => ({ ...p, signatory_type: t, signatory_name: '' }))}
                        style={{
                          flex: 1, padding: '8px 0', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer',
                          border: '1.5px solid', transition: 'all .15s',
                          borderColor: current.signatory_type === t ? '#e8533a' : '#e5e7eb',
                          background: current.signatory_type === t ? '#fff1f2' : '#fff',
                          color: current.signatory_type === t ? '#e8533a' : '#888',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                        }}
                      >
                        {t === 'employee'
                          ? <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>Employé</>
                          : <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>Entreprise externe</>
                        }
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={current.signatory_name}
                    onChange={e => setCurrent(p => ({ ...p, signatory_name: e.target.value }))}
                    placeholder={current.signatory_type === 'employee' ? "Nom de l'employé..." : "Nom de l'entreprise..."}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="emp-form-group">
                    <label>Type de contrat *</label>
                    <input type="text" value={current.type} onChange={e => setCurrent({ ...current, type: e.target.value })} placeholder="Ex: CDI, CDD, Stage..." required />
                  </div>
                  <div className="emp-form-group">
                    <label>Statut</label>
                    <select value={current.status} onChange={e => setCurrent({ ...current, status: e.target.value })}>
                      <option value="active">Actif</option>
                      <option value="expired">Expiré</option>
                      <option value="terminated">Résilié</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="emp-form-group">
                    <label>Date début *</label>
                    <input type="date" value={current.start_date} onChange={e => setCurrent({ ...current, start_date: e.target.value })} required />
                  </div>
                  <div className="emp-form-group">
                    <label>Date fin</label>
                    <input type="date" value={current.end_date} onChange={e => setCurrent({ ...current, end_date: e.target.value })} />
                  </div>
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

export default Contracts;
