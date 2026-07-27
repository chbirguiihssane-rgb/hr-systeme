import { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './Notifications.css';

const TYPE_META = {
  info:    { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>, bg: '#eff6ff', color: '#3b82f6', badgeClass: 'badge-info', label: 'Info' },
  warning: { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>, bg: '#fff7ed', color: '#f97316', badgeClass: 'badge-warning', label: 'Attention' },
  success: { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>, bg: '#f0fdf4', color: '#16a34a', badgeClass: 'badge-success', label: 'Succès' },
  error:   { icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>, bg: '#fff1f2', color: '#e8533a', badgeClass: 'badge-error', label: 'Erreur' },
};
const defaultMeta = TYPE_META.info;

const EMPTY = { type: 'info', title: '', message: '', link: '' };

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [search, setSearch]               = useState('');
  const [filterType, setFilterType]       = useState('');
  const [showModal, setShowModal]         = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId]           = useState(null);
  const [editMode, setEditMode]           = useState(false);
  const [current, setCurrent]             = useState(EMPTY);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    try { const r = await axiosInstance.get('/notifications'); setNotifications(r.data); }
    catch (e) { console.error(e); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) await axiosInstance.put(`/notifications/${current.id}`, current);
      else await axiosInstance.post('/notifications', current);
      fetchNotifications(); handleClose();
    } catch (e) { console.error(e); }
  };

  const handleMarkAsRead = async (id) => {
    try { await axiosInstance.patch(`/notifications/${id}/read`); fetchNotifications(); }
    catch (e) { console.error(e); }
  };

  const handleMarkAllAsRead = async () => {
    try { await axiosInstance.post('/notifications/mark-all-read'); fetchNotifications(); }
    catch (e) { console.error(e); }
  };

  const handleDeleteConfirm = async () => {
    try { await axiosInstance.delete(`/notifications/${deleteId}`); fetchNotifications(); }
    catch (e) { console.error(e); }
    setShowDeleteModal(false); setDeleteId(null);
  };

  const handleClose = () => { setShowModal(false); setEditMode(false); setCurrent(EMPTY); };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const filtered = notifications.filter(n => {
    const matchSearch = `${n.title} ${n.message}`.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType ? n.type === filterType : true;
    return matchSearch && matchType;
  });

  const meta = (type) => TYPE_META[type] || defaultMeta;

  return (
    <div className="emp-page notif-page">
      <div className="notif-header">
        <div>
          <h1 className="notif-title">Notifications</h1>
          <p className="notif-sub">{notifications.length} notification{notifications.length !== 1 ? 's' : ''}{unreadCount > 0 ? ` · ${unreadCount} non lue${unreadCount > 1 ? 's' : ''}` : ''}</p>
        </div>
        <div className="notif-header-actions">
          {unreadCount > 0 && (
            <button className="notif-mark-all-btn" onClick={handleMarkAllAsRead}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="20,6 9,17 4,12"/></svg>
              Tout marquer lu
            </button>
          )}
        </div>

      </div>

      <div className="notif-toolbar">
        <div className="notif-search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="notif-search" placeholder="Rechercher une notification..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="notif-filter" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">Tous les types</option>
          <option value="info">Info</option>
          <option value="warning">Attention</option>
          <option value="success">Succès</option>
          <option value="error">Erreur</option>
        </select>
      </div>

      <div className="notif-list">
        {filtered.length === 0 ? (
          <div className="emp-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            <p>Aucune notification</p>
          </div>
        ) : filtered.map(n => {
          const m = meta(n.type);
          return (
            <div key={n.id} className={`notif-item${!n.is_read ? ' unread' : ''}`}>
              <div className="notif-icon-bubble" style={{ background: m.bg, color: m.color }}>
                {m.icon}
              </div>
              <div className="notif-content">
                <div className="notif-item-head">
                  <span className="notif-item-title">{n.title}</span>
                  <span className={`notif-type-badge ${m.badgeClass}`}>{m.label}</span>
                  {!n.is_read && <span className="notif-new-chip">Nouveau</span>}
                </div>
                <div className="notif-item-msg">{n.message}</div>
                <div className="notif-item-date">
                  {new Date(n.created_at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <div className="notif-item-actions">
                {!n.is_read && (
                  <button className="emp-act-btn" title="Marquer comme lu" style={{ color: '#16a34a' }} onClick={() => handleMarkAsRead(n.id)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14"><polyline points="20,6 9,17 4,12"/></svg>
                  </button>
                )}

                <button className="emp-act-btn emp-act-del" title="Supprimer" onClick={() => { setDeleteId(n.id); setShowDeleteModal(true); }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2"/></svg>
                </button>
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
            <h4 className="emp-modal-sm-title">Supprimer cette notification ?</h4>
            <p className="emp-modal-sm-sub">Cette action est irréversible.</p>
            <div className="emp-modal-foot" style={{ justifyContent: 'center' }}>
              <button className="emp-btn-cancel" onClick={() => setShowDeleteModal(false)}>Annuler</button>
              <button className="emp-btn-ok" style={{ background: '#e8533a' }} onClick={handleDeleteConfirm}>Supprimer</button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
};

export default Notifications;
