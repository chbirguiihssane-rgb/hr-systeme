import { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './PendingUsers.css';

const API = 'http://localhost:8000';
const COLORS = ['#e8533a','#3b82f6','#22c55e','#a855f7','#14b8a6','#f97316','#eab308'];

const PendingUsers = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [modal, setModal] = useState(null); // 'form' | 'reject' | 'confirm-manager' | 'create-manager'
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    cin:'', phone:'', address:'', birth_date:'',
    hire_date: new Date().toISOString().split('T')[0],
    department_id:'', position_id:'', salary:''
  });
  const [managerForm, setManagerForm] = useState({
    name:'', username:'', password:'', department_id:''
  });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [uR, dR, pR] = await Promise.all([
        axiosInstance.get('/users/pending'),
        axiosInstance.get('/departments'),
        axiosInstance.get('/positions'),
      ]);
      console.log('PENDING USERS DATA:', JSON.stringify(uR.data.users, null, 2));
      setUsers(uR.data.users || []);
      setDepartments(dR.data || []);
      setPositions(pR.data || []);
    } catch(e) { console.error(e); }
  };

  const [managerSalaire, setManagerSalaire] = useState('');

  // Ouvrir le bon modal selon le role
  const openApprove = (u) => {
    setSelected(u);
    setError('');
    if (u.role === 'manager') {
      setManagerSalaire('');
      setModal('confirm-manager');
    } else {
      setForm({
        cin:           u.temp_cin         || '',
        phone:         u.phone            || '',
        address:       u.address          || '',
        birth_date:    u.birth_date        ? u.birth_date.split('T')[0] : '',
        hire_date:     new Date().toISOString().split('T')[0],
        department_id: u.department_id    ? String(u.department_id) : '',
        position_id:   u.temp_position_id ? String(u.temp_position_id) : '',
        salary:        '',
      });
      setModal('form');
    }
  };

  const openReject = (u) => { setSelected(u); setModal('reject'); };
  const closeModal = () => { setModal(null); setSelected(null); setError(''); };

  // Approuver manager directement
  const confirmApproveManager = async () => {
    if (!managerSalaire) { setError('Veuillez saisir le salaire'); return; }
    try {
      await axiosInstance.post(`/users/${selected.id}/approve`, { salary: managerSalaire });
      setSuccess(`${selected.name} a ete approuve comme Manager !`);
      closeModal(); fetchAll();
    } catch(e) {
      setError(e.response?.data?.message || 'Erreur');
    }
  };

  // Approuver employe avec formulaire
  const handleSubmitApproval = async (e) => {
    e.preventDefault(); setError('');
    try {
      await axiosInstance.post(`/users/${selected.id}/approve`, form);
      setSuccess(`${selected.name} a ete approuve avec succes !`);
      closeModal(); fetchAll();
    } catch(e) {
      setError(e.response?.data?.message || e.response?.data?.error || 'Erreur lors de l\'approbation');
    }
  };

  const confirmReject = async () => {
    try {
      await axiosInstance.post(`/users/${selected.id}/reject`);
      setSuccess('Demande rejetee');
      closeModal(); fetchAll();
    } catch(e) { setError('Erreur lors du rejet'); closeModal(); }
  };

  const handleCreateManager = async (e) => {
    e.preventDefault(); setError('');
    try {
      await axiosInstance.post('/admin/create-manager', managerForm);
      setSuccess(`Manager "${managerForm.name}" créé avec succès ! Identifiant: ${managerForm.username}`);
      setManagerForm({ name:'', username:'', password:'', department_id:'' });
      closeModal();
    } catch(e) {
      setError(e.response?.data?.message || e.response?.data?.errors?.username?.[0] || 'Erreur lors de la création');
    }
  };

  const roleLabel = (r) => r === 'manager' ? 'Manager' : 'Employe';
  const roleColor = (r) => r === 'manager' ? '#3b82f6' : '#14b8a6';
  const roleBg    = (r) => r === 'manager' ? '#eff6ff' : '#f0fdfa';

  return (
    <div className="pu-page">
      <div className="pu-header">
        <div>
          <h1 className="pu-title">Demandes d'acces</h1>
          <p className="pu-sub">Approuvez ou rejetez les nouvelles demandes d'inscription</p>
        </div>
        <div className="pu-badge-count">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>
          {users.length} en attente
        </div>
      </div>

      {error   && <div className="pu-alert pu-alert-err"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>{error}<button onClick={()=>setError('')}>x</button></div>}
      {success && <div className="pu-alert pu-alert-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><polyline points="20,6 9,17 4,12"/></svg>{success}<button onClick={()=>setSuccess('')}>x</button></div>}

      {users.length === 0 ? (
        <div className="pu-empty">
          <div className="pu-empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <h3>Aucune demande en attente</h3>
          <p>Toutes les demandes ont ete traitees</p>
        </div>
      ) : (
        <div className="pu-grid">
          {users.map((u, i) => (
            <div key={u.id} className="pu-card">
              <div className="pu-card-accent" style={{background: COLORS[i % COLORS.length]}}></div>
              <div className="pu-card-body">
                <div className="pu-avatar-wrap">
                  {u.photo ? (
                    <img src={`${API}${u.photo}`} alt={u.name} className="pu-avatar-img"/>
                  ) : (
                    <div className="pu-avatar-init" style={{background: COLORS[i % COLORS.length]}}>
                      {u.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                  )}
                  <div className="pu-avatar-status"></div>
                </div>
                <h3 className="pu-name">{u.name}</h3>
                <p className="pu-email">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  {u.email}
                </p>
                <div className="pu-role-badge" style={{color: roleColor(u.role), background: roleBg(u.role)}}>
                  {u.role === 'manager' ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  )}
                  {roleLabel(u.role)}
                </div>
                <div className="pu-info-row">
                  {u.temp_department && <span className="pu-pill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="11" height="11"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>{u.temp_department}</span>}
                  {u.temp_position  && <span className="pu-pill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="11" height="11"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>{u.temp_position}</span>}
                </div>
                <p className="pu-date">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  {new Date(u.created_at).toLocaleDateString('fr-FR', {day:'numeric',month:'long',year:'numeric'})}
                </p>
                <div className="pu-actions">
                  <button className="pu-btn-approve" onClick={() => openApprove(u)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14"><polyline points="20,6 9,17 4,12"/></svg>
                    Approuver
                  </button>
                  <button className="pu-btn-reject" onClick={() => openReject(u)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    Rejeter
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal confirmation Manager */}
      {modal === 'confirm-manager' && (
        <div className="pu-overlay" onClick={closeModal}>
          <div className="pu-modal" onClick={e=>e.stopPropagation()}>
            <div className="pu-modal-icon" style={{background:'#eff6ff',color:'#3b82f6'}}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="32" height="32"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <h3 className="pu-modal-title">Approuver le Manager</h3>
            <p className="pu-modal-sub">Approuver <strong>{selected?.name}</strong> comme Manager ?</p>
            {error && <div className="pu-alert pu-alert-err" style={{marginBottom:12,textAlign:'left'}}>{error}</div>}
            <div className="pu-form-group" style={{margin:'12px 0'}}>
              <label style={{fontWeight:600,fontSize:13}}>Salaire *</label>
              <input
                type="number"
                step="0.01"
                value={managerSalaire}
                onChange={e=>setManagerSalaire(e.target.value)}
                placeholder="Ex: 8000"
                style={{width:'100%',padding:'8px 12px',border:'1px solid #e2e8f0',borderRadius:8,fontSize:14,marginTop:4}}
                autoFocus
              />
            </div>
            <div className="pu-modal-actions">
              <button className="pu-modal-cancel" onClick={closeModal}>Annuler</button>
              <button className="pu-modal-ok" style={{background:'#3b82f6'}} onClick={confirmApproveManager}>Approuver</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal formulaire Employe */}
      {modal === 'form' && (
        <div className="pu-overlay" onClick={closeModal}>
          <div className="pu-modal pu-modal-lg" onClick={e=>e.stopPropagation()}>
            <div className="pu-modal-head">
              <div className="pu-modal-head-info">
                <div className="pu-modal-av" style={{background: COLORS[users.findIndex(u=>u.id===selected?.id) % COLORS.length]}}>
                  {selected?.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <h3>Completer le profil</h3>
                  <span className="pu-modal-head-name">{selected?.name}</span>
                </div>
              </div>
              <button className="pu-modal-close" onClick={closeModal}>x</button>
            </div>
            {error && <div className="pu-alert pu-alert-err" style={{margin:'0 0 16px'}}>{error}</div>}
            <form onSubmit={handleSubmitApproval} className="pu-form">
              <div className="pu-form-row">
                <div className="pu-form-group">
                  <label>CIN</label>
                  <input type="text" value={form.cin} readOnly style={{background:'#f8f9fa',cursor:'default'}}/>
                </div>
                <div className="pu-form-group">
                  <label>Telephone</label>
                  <input type="text" value={form.phone} readOnly style={{background:'#f8f9fa',cursor:'default'}}/>
                </div>
              </div>
              <div className="pu-form-group">
                <label>Adresse</label>
                <input type="text" value={form.address} readOnly style={{background:'#f8f9fa',cursor:'default'}}/>
              </div>
              <div className="pu-form-row">
                <div className="pu-form-group">
                  <label>Date de naissance</label>
                  <input type="date" value={form.birth_date} readOnly style={{background:'#f8f9fa',cursor:'default'}}/>
                </div>
                <div className="pu-form-group">
                  <label>Date d'embauche *</label>
                  <input type="date" value={form.hire_date} onChange={e=>setForm({...form,hire_date:e.target.value})} required/>
                </div>
              </div>
              <div className="pu-form-row">
                <div className="pu-form-group">
                  <label>Departement</label>
                  <input type="text" value={departments.find(d=>String(d.id)===String(form.department_id))?.name || form.department_id} readOnly style={{background:'#f8f9fa',cursor:'default'}}/>
                </div>
                <div className="pu-form-group">
                  <label>Poste</label>
                  <input type="text" value={positions.find(p=>String(p.id)===String(form.position_id))?.title || form.position_id} readOnly style={{background:'#f8f9fa',cursor:'default'}}/>
                </div>
              </div>
              <div className="pu-form-group">
                <label>Salaire *</label>
                <input type="number" step="0.01" value={form.salary} onChange={e=>setForm({...form,salary:e.target.value})} required placeholder="Ex: 5000" autoFocus/>
              </div>
              <div className="pu-modal-actions">
                <button type="button" className="pu-modal-cancel" onClick={closeModal}>Annuler</button>
                <button type="submit" className="pu-modal-ok" style={{background:'#e8533a'}}>Approuver et creer le profil</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Rejet */}
      {modal === 'reject' && (
        <div className="pu-overlay" onClick={closeModal}>
          <div className="pu-modal" onClick={e=>e.stopPropagation()}>
            <div className="pu-modal-icon" style={{background:'#fff1f2',color:'#e8533a'}}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="32" height="32"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </div>
            <h3 className="pu-modal-title">Rejeter la demande</h3>
            <p className="pu-modal-sub">Rejeter la demande de <strong>{selected?.name}</strong> ? Cette action est irreversible.</p>
            <div className="pu-modal-actions">
              <button className="pu-modal-cancel" onClick={closeModal}>Annuler</button>
              <button className="pu-modal-ok" style={{background:'#e8533a'}} onClick={confirmReject}>Rejeter</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Créer Manager */}
      {modal === 'create-manager' && (
        <div className="pu-overlay" onClick={closeModal}>
          <div className="pu-modal pu-modal-lg" onClick={e=>e.stopPropagation()}>
            <div className="pu-modal-head">
              <div className="pu-modal-head-info">
                <div className="pu-modal-av" style={{background:'#3b82f6'}}>M</div>
                <div>
                  <h3>Créer un Manager</h3>
                  <span className="pu-modal-head-name">Nouveau compte manager</span>
                </div>
              </div>
              <button className="pu-modal-close" onClick={closeModal}>x</button>
            </div>
            {error && <div className="pu-alert pu-alert-err" style={{margin:'0 0 16px'}}>{error}</div>}
            <form onSubmit={handleCreateManager} className="pu-form">
              <div className="pu-form-row">
                <div className="pu-form-group">
                  <label>Nom complet *</label>
                  <input type="text" value={managerForm.name} onChange={e=>setManagerForm({...managerForm,name:e.target.value})} required placeholder="Ex: Ahmed Benali"/>
                </div>
                <div className="pu-form-group">
                  <label>Identifiant (username) *</label>
                  <input type="text" value={managerForm.username} onChange={e=>setManagerForm({...managerForm,username:e.target.value.toLowerCase().replace(/\s/g,'')})} required placeholder="Ex: ahmed.benali"/>
                </div>
              </div>
              <div className="pu-form-row">
                <div className="pu-form-group">
                  <label>Mot de passe *</label>
                  <input type="password" value={managerForm.password} onChange={e=>setManagerForm({...managerForm,password:e.target.value})} required placeholder="Min. 6 caractères" minLength={6}/>
                </div>
                <div className="pu-form-group">
                  <label>Département *</label>
                  <select value={managerForm.department_id} onChange={e=>setManagerForm({...managerForm,department_id:e.target.value})} required>
                    <option value="">Sélectionner...</option>
                    {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={{background:'#eff6ff',borderRadius:8,padding:'10px 14px',fontSize:13,color:'#3b82f6',marginBottom:8}}>
                Le manager se connectera avec l'identifiant <strong>{managerForm.username || 'username'}</strong> et son mot de passe.
              </div>
              <div className="pu-modal-actions">
                <button type="button" className="pu-modal-cancel" onClick={closeModal}>Annuler</button>
                <button type="submit" className="pu-modal-ok" style={{background:'#3b82f6'}}>Créer le Manager</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingUsers;