import { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './Messages.css';

const TOPIC_META = {
  "Demande d'information": { icon: '❓', bg: '#eff6ff', color: '#3b82f6' },
  'Réclamation':           { icon: '⚠️', bg: '#fff7ed', color: '#f97316' },
  'Suggestion':            { icon: '💡', bg: '#fefce8', color: '#eab308' },
  'Autre':                 { icon: '📧', bg: '#f0fdf4', color: '#22c55e' },
};
const defaultMeta = { icon: '📧', bg: '#f8fafc', color: '#64748b' };

const Messages = () => {
  const [messages, setMessages]         = useState([]);
  const [search, setSearch]             = useState('');
  const [showModal, setShowModal]       = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selected, setSelected]         = useState(null);
  const [deleteId, setDeleteId]         = useState(null);

  useEffect(() => { fetchMessages(); }, []);

  const fetchMessages = async () => {
    try { const r = await axiosInstance.get('/messages'); setMessages(r.data); }
    catch (e) { console.error(e); }
  };

  const handleView = async (msg) => {
    setSelected(msg); setShowModal(true);
    if (!msg.is_read) {
      try { await axiosInstance.patch(`/messages/${msg.id}/read`); fetchMessages(); }
      catch (e) { console.error(e); }
    }
  };

  const handleDeleteConfirm = async () => {
    try { await axiosInstance.delete(`/messages/${deleteId}`); fetchMessages(); }
    catch (e) { console.error(e); }
    setShowDeleteModal(false); setDeleteId(null);
  };

  const filtered = messages.filter(m =>
    `${m.name} ${m.email} ${m.topic} ${m.message}`.toLowerCase().includes(search.toLowerCase())
  );
  const unreadCount = messages.filter(m => !m.is_read).length;

  const meta = (topic) => TOPIC_META[topic] || defaultMeta;

  return (
    <div className="emp-page messages-page">
      <div className="messages-header">
        <div>
          <h1 className="messages-title">Messages</h1>
          <p className="messages-sub">Messages reçus depuis le formulaire de contact</p>
        </div>
        {unreadCount > 0 && (
          <span className="msg-unread-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            {unreadCount} non lu{unreadCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div className="messages-toolbar">
        <div className="messages-search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="messages-search" placeholder="Rechercher un message..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="messages-grid">
        {filtered.length === 0 ? (
          <div className="emp-empty" style={{ gridColumn: '1/-1' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            <p>Aucun message</p>
          </div>
        ) : filtered.map(msg => {
          const m = meta(msg.topic);
          return (
            <div key={msg.id} className={`msg-card${!msg.is_read ? ' unread' : ''}`} onClick={() => handleView(msg)}>
              <div className="msg-card-top" style={{ background: m.bg }}>
                <div className="msg-topic-icon" style={{ background: 'rgba(255,255,255,.75)' }}>{m.icon}</div>
                <div className="msg-meta">
                  <div className="msg-topic-title">{msg.topic}</div>
                  <div className="msg-from">{msg.name}</div>
                </div>
                {!msg.is_read && <div className="msg-new-dot" />}
              </div>
              <div className="msg-card-body">
                <div className="msg-email">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  {msg.email}
                </div>
                <div className="msg-preview">{msg.message}</div>
                <div className="msg-card-footer">
                  <span className="msg-date">
                    {new Date(msg.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                  <button className="emp-act-btn emp-act-del" title="Supprimer" onClick={e => { e.stopPropagation(); setDeleteId(msg.id); setShowDeleteModal(true); }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2"/></svg>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail Modal */}
      {showModal && selected && (
        <div className="emp-overlay" onClick={() => setShowModal(false)}>
          <div className="emp-modal" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
            <div className="emp-modal-head">
              <h3>Détails du message</h3>
              <button className="emp-modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="emp-modal-body" style={{ padding: '20px 24px' }}>
              <div className="msg-detail-section">
                <div className="msg-detail-label">Sujet</div>
                <div className="msg-detail-value">{selected.topic}</div>
              </div>
              <div className="msg-detail-section">
                <div className="msg-detail-label">De</div>
                <div className="msg-detail-value">{selected.name}</div>
              </div>
              <div className="msg-detail-section">
                <div className="msg-detail-label">Email</div>
                <div className="msg-detail-value">{selected.email}</div>
              </div>
              <div className="msg-detail-section">
                <div className="msg-detail-label">Date</div>
                <div className="msg-detail-value">
                  {new Date(selected.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <div className="msg-detail-section">
                <div className="msg-detail-label">Message</div>
                <div className="msg-detail-content">{selected.message}</div>
              </div>
            </div>
            <div className="emp-modal-foot" style={{ justifyContent: 'flex-end', padding: '12px 24px 20px' }}>
              <button className="emp-btn-cancel" onClick={() => setShowModal(false)}>Fermer</button>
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
            <h4 className="emp-modal-sm-title">Supprimer ce message ?</h4>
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

export default Messages;
