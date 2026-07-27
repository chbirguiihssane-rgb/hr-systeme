import { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './Certificates.css';

const API = 'http://localhost:8000';

const STATUS_LABELS = { pending: 'En attente', issued: 'Delivre', rejected: 'Rejete' };
const STATUS_CLASSES = { pending: 'status-pending', issued: 'status-issued', rejected: 'status-rejected' };
const TYPE_ICONS = {
  'Certificat de travail': '',
  'Attestation de salaire': '',
  'Attestation de stage': '',
  'Certificat de residence': '',
  'Autre': '',
};

const Certificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [statusAction, setStatusAction] = useState(null); // 'issued' or 'rejected'
  const [current, setCurrent] = useState({ employee_name: '', type: '', start_date: '', end_date: '' });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  useEffect(() => { fetchCertificates(); fetchEmployees(); }, []);

  const fetchCertificates = async () => {
    try { const r = await axiosInstance.get('/certificates'); setCertificates(r.data); }
    catch (e) { console.error(e); }
  };

  const fetchEmployees = async () => {
    try { const r = await axiosInstance.get('/employees'); setEmployees(r.data); }
    catch (e) { console.error(e); }
  };

  const filtered = certificates.filter(c => {
    const name = `${c.employee_name || ''} ${c.employee?.first_name || ''} ${c.employee?.last_name || ''}`.toLowerCase();
    const q = search.toLowerCase();
    const matchSearch = !q || name.includes(q) || (c.type || '').toLowerCase().includes(q);
    const matchStatus = !filterStatus || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(current).forEach(([k, v]) => { if (v !== null && v !== undefined && v !== '') fd.append(k, v); });
      if (photoFile) fd.append('photo_file', photoFile);
      if (editMode) await axiosInstance.post(`/certificates/${current.id}?_method=PUT`, fd);
      else await axiosInstance.post('/certificates', fd);
      fetchCertificates(); handleClose();
    } catch (e) { console.error(e); }
  };

  const handleClose = () => {
    setShowModal(false); setEditMode(false);
    setCurrent({ employee_name: '', type: '', start_date: '', end_date: '' });
    setPhotoFile(null); setPhotoPreview(null);
  };

  const handlePhotoChange = (e) => {
    const f = e.target.files[0];
    if (f) { setPhotoFile(f); setPhotoPreview(URL.createObjectURL(f)); }
  };

  const confirmDelete = async () => {
    try { await axiosInstance.delete(`/certificates/${deleteId}`); fetchCertificates(); }
    catch (e) { console.error(e); }
    setShowDeleteModal(false); setDeleteId(null);
  };

  const handleStatusChange = async () => {
    try {
      await axiosInstance.patch(`/certificates/${selectedCert.id}/status`, {
        status: statusAction,
      });
      fetchCertificates();
      setShowStatusModal(false);
      setSelectedCert(null);
      setStatusAction(null);
    } catch (e) { console.error(e); }
  };

  return (
    <div className="emp-page">
      {/* Header */}
      <div className="emp-header">
        <div>
          <h1 className="emp-title">Gestion des Certificats</h1>
          <p className="emp-sub">{filtered.length} certificat{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="emp-btn-add" onClick={() => setShowModal(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Ajouter un certificat
        </button>
      </div>

      {/* Filters */}
      <div className="admin-filters">
        <div className="admin-search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            placeholder="Rechercher par employe ou type..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="admin-filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="issued">Delivre</option>
          <option value="rejected">Rejete</option>
        </select>
      </div>

      {/* Cards grid */}
      <div className="cert-grid">
        {filtered.length === 0 ? (
          <div className="emp-empty" style={{ gridColumn: '1/-1' }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}></div>
            <p>Aucun certificat trouve</p>
          </div>
        ) : filtered.map((cert, i) => (
          <div key={cert.id} className="cert-card-new" onClick={() => { setSelectedCert(cert); setShowDetailsModal(true); }}>
            <div style={{ display: 'flex', minHeight: 130 }}>
              {/* Gauche : photo ou icône */}
              <div style={{ width: '50%', flexShrink: 0, background: cert.photo_url ? '#f8fafc' : '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid #f0f0f0', overflow: 'hidden', borderRadius: '14px 0 0 14px', position: 'relative' }}>
                {cert.photo_url ? (
                  <img
                    src={cert.photo_url.startsWith('http') ? cert.photo_url : `${API}${cert.photo_url}`}
                    alt="cert"
                    style={{ maxWidth: '100%', maxHeight: 130, objectFit: 'contain' }}
                  />
                ) : (
                  <div className="cert-card-icon-wrap">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#e8533a" strokeWidth="1.8" width="26" height="26"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10,9 9,9 8,9"/></svg>
                  </div>
                )}
                {cert.start_date && cert.end_date && (
                  <div className="cert-card-badge-days" style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
                    {Math.round((new Date(cert.end_date) - new Date(cert.start_date)) / 86400000) + 1} j
                  </div>
                )}
              </div>
              {/* Droite : infos + actions */}
              <div style={{ flex: 1, padding: '12px 14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div className="cert-card-title-new">{cert.type}</div>
                  <div className="cert-card-sub-new">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    <span style={{ fontSize: 12 }}>{cert.employee_name || `${cert.employee?.first_name || ''} ${cert.employee?.last_name || ''}`.trim() || '—'}</span>
                  </div>
                  {(cert.start_date || cert.end_date) && (
                    <div className="cert-card-sub-new">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      <span style={{ fontSize: 11 }}>{cert.start_date ? new Date(cert.start_date).toLocaleDateString('fr-FR') : ''}{cert.end_date ? ' → ' + new Date(cert.end_date).toLocaleDateString('fr-FR') : ''}</span>
                    </div>
                  )}
                </div>
                <div className="cert-card-footer-new" style={{ padding: '8px 0 0', borderTop: '1px solid #f5f5f5' }} onClick={e => e.stopPropagation()}>
                  <div style={{ flex: 1 }} />
                  {cert.status === 'pending' && (
                    <>
                      <button className="emp-act-btn" title="Délivrer" style={{ color: '#22c55e' }} onClick={() => {
                        setSelectedCert(cert);
                        setStatusAction('issued');
                        setShowStatusModal(true);
                      }}>
                        ✓
                      </button>
                      <button className="emp-act-btn emp-act-del" title="Rejeter" onClick={() => {
                        setSelectedCert(cert);
                        setStatusAction('rejected');
                        setShowStatusModal(true);
                      }}>
                        ✗
                      </button>
                    </>
                  )}
                  <button className="emp-act-btn" title="Modifier" onClick={() => {
                    setCurrent({ ...cert, employee_name: cert.employee_name || `${cert.employee?.first_name || ''} ${cert.employee?.last_name || ''}`.trim(), start_date: cert.start_date ? cert.start_date.split('T')[0] : '', end_date: cert.end_date ? cert.end_date.split('T')[0] : '' });
                    setEditMode(true); setShowModal(true);
                    if (cert.photo_url) setPhotoPreview(cert.photo_url.startsWith('http') ? cert.photo_url : `${API}${cert.photo_url}`);
                    else setPhotoPreview(null);
                  }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button className="emp-act-btn emp-act-del" title="Supprimer" onClick={() => { setDeleteId(cert.id); setShowDeleteModal(true); }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedCert && (
        <div className="emp-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="emp-modal" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-head">
              <h3>Details du certificat</h3>
              <button className="emp-modal-close" onClick={() => setShowDetailsModal(false)}>x</button>
            </div>
            <div className="emp-modal-body">
              <div className="cert-detail-row"><span>Employe</span><strong>{selectedCert.employee_name || `${selectedCert.employee?.first_name || ''} ${selectedCert.employee?.last_name || ''}`.trim()}</strong></div>
              <div className="cert-detail-row"><span>Type</span><strong>{selectedCert.type}</strong></div>
              {selectedCert.start_date && <div className="cert-detail-row"><span>Période</span><strong>{new Date(selectedCert.start_date).toLocaleDateString('fr-FR')}{selectedCert.end_date ? ' → ' + new Date(selectedCert.end_date).toLocaleDateString('fr-FR') : ''}</strong></div>}
              {selectedCert.start_date && selectedCert.end_date && <div className="cert-detail-row"><span>Durée</span><strong>{Math.round((new Date(selectedCert.end_date) - new Date(selectedCert.start_date)) / 86400000) + 1} jour(s)</strong></div>}

            </div>
          </div>
        </div>
      )}

      {/* Status Modal */}
      {showStatusModal && selectedCert && (
        <div className="emp-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="emp-modal emp-modal-sm" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-icon-wrap" style={{ background: statusAction === 'issued' ? '#dcfce7' : '#fff1f2', color: statusAction === 'issued' ? '#22c55e' : '#e8533a' }}>
              {statusAction === 'issued' ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28"><polyline points="20,6 9,17 4,12"/></svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              )}
            </div>
            <h4 className="emp-modal-sm-title">{statusAction === 'issued' ? 'Délivrer ce certificat ?' : 'Rejeter ce certificat ?'}</h4>
            <p className="emp-modal-sm-sub">Cette action mettra à jour le statut.</p>
            <div className="emp-modal-foot" style={{ justifyContent: 'center' }}>
              <button className="emp-btn-cancel" onClick={() => setShowStatusModal(false)}>Annuler</button>
              <button className="emp-btn-ok" style={{ background: statusAction === 'issued' ? '#22c55e' : '#e8533a' }} onClick={handleStatusChange}>
                {statusAction === 'issued' ? 'Délivrer' : 'Rejeter'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="emp-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="emp-modal emp-modal-sm" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-icon-wrap" style={{ background: '#fff1f2', color: '#e8533a' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/></svg>
            </div>
            <h4 className="emp-modal-sm-title">Supprimer ce certificat ?</h4>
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
              <h3>{editMode ? 'Modifier' : 'Ajouter'} un certificat</h3>
              <button className="emp-modal-close" onClick={handleClose}>x</button>
            </div>
            <div className="emp-modal-body">
              <form onSubmit={handleSubmit} className="emp-form">
                <div className="emp-form-group">
                  <label>Nom de l'employé *</label>
                  <input type="text" value={current.employee_name || ''} onChange={e => setCurrent({ ...current, employee_name: e.target.value })} placeholder="Nom complet de l'employé..." required />
                </div>
                <div className="emp-form-group">
                  <label>Type de certificat *</label>
                  <input type="text" value={current.type} onChange={e => setCurrent({ ...current, type: e.target.value })} placeholder="Ex: Certificat de travail, Attestation de salaire..." required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="emp-form-group">
                    <label>Date début *</label>
                    <input type="date" value={current.start_date || ''} onChange={e => setCurrent({ ...current, start_date: e.target.value })} required />
                  </div>
                  <div className="emp-form-group">
                    <label>Date fin *</label>
                    <input type="date" value={current.end_date || ''} onChange={e => setCurrent({ ...current, end_date: e.target.value })} required />
                  </div>
                </div>
                {current.start_date && current.end_date && (() => {
                  const days = Math.round((new Date(current.end_date) - new Date(current.start_date)) / 86400000) + 1;
                  return days > 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: '#eff6ff', borderRadius: 10, border: '1.5px solid #bfdbfe' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>
                      <span style={{ fontSize: 13, color: '#1d4ed8', fontWeight: 600 }}>{days} jour{days > 1 ? 's' : ''}</span>
                    </div>
                  ) : null;
                })()}
                <div className="emp-form-group">
                  <label>Photo / Document</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    {photoPreview ? (
                      <img src={photoPreview} alt="cert" style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', border: '1.5px solid #e5e7eb', flexShrink: 0 }} />
                    ) : (
                      <div style={{ width: 64, height: 64, borderRadius: 10, background: '#f8fafc', border: '1.5px dashed #d1d5db', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5" width="26" height="26"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
                      </div>
                    )}
                    <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 14px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 13, fontWeight: 600, color: '#555', background: '#fff' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = '#e8533a'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                      {photoPreview ? 'Changer' : 'Choisir'}
                      <input type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={handlePhotoChange} />
                    </label>
                    {photoPreview && <button type="button" style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: 18 }} onClick={() => { setPhotoPreview(null); setPhotoFile(null); }}>×</button>}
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

export default Certificates;