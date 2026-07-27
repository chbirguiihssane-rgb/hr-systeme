import React, { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './Employees.css';

const COLORS = ['#3b82f6','#e8533a','#22c55e','#a855f7','#14b8a6','#f97316','#eab308'];
const PER_PAGE = 10;

const Managers = () => {
  const [managers, setManagers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [page, setPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteMultiple, setDeleteMultiple] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editManager, setEditManager] = useState(null);
  const [editForm, setEditForm] = useState({ name:'', department_id:'', phone:'', salary:'', address:'', birth_date:'' });
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ name:'', username:'', password:'', department_id:'', phone:'', salary:'', address:'', birth_date:'' });
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    fetchManagers();
    axiosInstance.get('/departments').then(r => setDepartments(r.data)).catch(() => {});
  }, []);

  const fetchManagers = () => {
    axiosInstance.get('/managers').then(r => setManagers(r.data.managers || [])).catch(() => {});
  };

  const filtered = managers.filter(m => {
    const matchSearch = (m.name||'').toLowerCase().includes(search.toLowerCase()) ||
                        (m.username||'').toLowerCase().includes(search.toLowerCase());
    const matchDept = !filterDept || String(m.department_id) === filterDept;
    return matchSearch && matchDept;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE);

  const toggleSelect = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const toggleAll = () => setSelected(s => s.length === paginated.length ? [] : paginated.map(m => m.id));
  const allChecked = paginated.length > 0 && paginated.every(m => selected.includes(m.id));

  const openEdit = (m) => {
    setEditManager(m);
    const tempData = m.temp_data ? (typeof m.temp_data === 'string' ? JSON.parse(m.temp_data) : m.temp_data) : {};
    setEditForm({
      name: m.name || '',
      department_id: m.department_id ? String(m.department_id) : '',
      phone: m.phone || '',
      salary: tempData.salary || '',
      address: m.address || '',
      birth_date: m.birth_date ? m.birth_date.split('T')[0] : '',
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.put(`/managers/${editManager.id}`, editForm);
      fetchManagers();
      setShowEditModal(false);
    } catch(err) {
      alert('Erreur: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/admin/create-manager', addForm);
      fetchManagers();
      setShowAddModal(false);
      setAddForm({ name:'', username:'', password:'', department_id:'', phone:'', salary:'', address:'', birth_date:'' });
    } catch(err) {
      alert('Erreur: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async () => {
    try {
      if (deleteMultiple) {
        await Promise.all(selected.map(id => axiosInstance.delete(`/managers/${id}`)));
        setSelected([]);
      } else {
        await axiosInstance.delete(`/managers/${deleteId}`);
      }
      fetchManagers();
      setShowDeleteModal(false);
    } catch(err) {
      alert('Erreur lors de la suppression');
    }
  };

  return (
    <div className="emp-page">
      <div className="emp-header">
        <div>
          <h1 className="emp-title">Gestion des Managers</h1>
          <p className="emp-sub">{managers.length} managers au total</p>
        </div>
        <button className="emp-btn-add" onClick={() => setShowAddModal(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Ajouter un manager
        </button>
        {selected.length > 0 && (
          <button className="emp-btn-del-sel" onClick={() => { setDeleteMultiple(true); setShowDeleteModal(true); }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/></svg>
            Supprimer la sélection ({selected.length})
          </button>
        )}
      </div>

      <div className="emp-filters">
        <div className="emp-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input placeholder="Rechercher par nom ou identifiant..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
          {search && <button className="emp-search-clear" onClick={()=>{setSearch('');setPage(1);}}>x</button>}
        </div>
        <select className="emp-select" value={filterDept} onChange={e=>{setFilterDept(e.target.value);setPage(1);}}>
          <option value="">Tous les départements</option>
          {departments.map(d=><option key={d.id} value={String(d.id)}>{d.name}</option>)}
        </select>
        {(search||filterDept) && <button className="emp-clear-btn" onClick={()=>{setSearch('');setFilterDept('');setPage(1);}}>Effacer filtres</button>}
      </div>

      <div className="emp-table-wrap">
        <table className="emp-table">
          <thead>
            <tr>
              <th style={{width:44}}>
                <input type="checkbox" className="emp-check" checked={allChecked} onChange={toggleAll}/>
              </th>
              <th>AVATAR</th>
              <th>NOM</th>
              <th>IDENTIFIANT</th>
              <th>DÉPARTEMENT</th>
              <th>TÉLÉPHONE</th>
              <th>STATUT</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={8}>
                <div className="emp-empty">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                  <p>Aucun manager trouvé</p>
                </div>
              </td></tr>
            ) : paginated.map((m, i) => (
              <tr key={m.id} className={`emp-row${selected.includes(m.id) ? ' emp-row-selected' : ''}`}>
                <td><input type="checkbox" className="emp-check" checked={selected.includes(m.id)} onChange={() => toggleSelect(m.id)}/></td>
                <td>
                  <div className="emp-av-wrap">
                    <div className="emp-av-init" style={{background: COLORS[i % COLORS.length]}}>
                      {m.name?.charAt(0)?.toUpperCase() || 'M'}
                    </div>
                  </div>
                </td>
                <td>
                  <div className="emp-name-col">
                    <span className="emp-fullname">{m.name}</span>
                    <span className="emp-email">{m.username || ''}</span>
                  </div>
                </td>
                <td><span className="emp-id">{m.username || '—'}</span></td>
                <td>{m.department?.name || <span className="emp-dash">—</span>}</td>
                <td>{m.phone || <span className="emp-dash">—</span>}</td>
                <td>
                  <span className={`emp-badge ${m.approved ? 'sb-active' : 'sb-pending'}`}>
                    {m.approved ? 'Actif' : 'En attente'}
                  </span>
                </td>
                <td>
                  <div className="emp-actions">
                    <button className="emp-act-btn" title="Modifier" onClick={() => openEdit(m)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button className="emp-act-btn emp-act-del" title="Supprimer" onClick={() => { setDeleteId(m.id); setDeleteMultiple(false); setShowDeleteModal(true); }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="emp-pagination">
          <span className="emp-pag-info">Affichage {Math.min((page-1)*PER_PAGE+1, filtered.length)}–{Math.min(page*PER_PAGE, filtered.length)} sur {filtered.length}</span>
          <div className="emp-pag-btns">
            <button className="emp-pag-btn" disabled={page===1} onClick={()=>setPage(p=>p-1)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="15,18 9,12 15,6"/></svg>
            </button>
            {Array.from({length:totalPages},(_,i)=>i+1).map(p=>(
              <button key={p} className={`emp-pag-btn${page===p?' emp-pag-active':''}`} onClick={()=>setPage(p)}>{p}</button>
            ))}
            <button className="emp-pag-btn" disabled={page===totalPages} onClick={()=>setPage(p=>p+1)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="9,18 15,12 9,6"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && editManager && (
        <div className="emp-overlay" onClick={() => setShowEditModal(false)}>
          <div className="emp-modal emp-modal-lg" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-head">
              <h3>Modifier le Manager</h3>
              <button className="emp-modal-close" onClick={() => setShowEditModal(false)}>x</button>
            </div>
            <div className="emp-modal-body">
              <form onSubmit={handleEditSubmit} className="emp-form">
                <div className="emp-form-row">
                  <div className="emp-form-group">
                    <label>Nom complet *</label>
                    <input type="text" value={editForm.name} onChange={e=>setEditForm({...editForm,name:e.target.value})} required/>
                  </div>
                </div>
                <div className="emp-form-row">
                  <div className="emp-form-group">
                    <label>Département</label>
                    <select value={editForm.department_id} onChange={e=>setEditForm({...editForm,department_id:e.target.value})}>
                      <option value="">Sélectionner</option>
                      {departments.map(d=><option key={d.id} value={String(d.id)}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="emp-form-group">
                    <label>Salaire (DH)</label>
                    <input type="number" value={editForm.salary} onChange={e=>setEditForm({...editForm,salary:e.target.value})} placeholder="Ex: 8000"/>
                  </div>
                </div>
                <div className="emp-form-row">
                  <div className="emp-form-group">
                    <label>Date de naissance</label>
                    <input type="date" value={editForm.birth_date} onChange={e=>setEditForm({...editForm,birth_date:e.target.value})}/>
                  </div>
                  <div className="emp-form-group">
                    <label>Téléphone</label>
                    <input type="text" value={editForm.phone} onChange={e=>setEditForm({...editForm,phone:e.target.value})}/>
                  </div>
                </div>
                <div className="emp-form-group">
                  <label>Adresse</label>
                  <textarea rows={2} value={editForm.address} onChange={e=>setEditForm({...editForm,address:e.target.value})} placeholder="Adresse complète"/>
                </div>
                <div className="emp-modal-foot">
                  <button type="button" className="emp-btn-cancel" onClick={() => setShowEditModal(false)}>Annuler</button>
                  <button type="submit" className="emp-btn-ok" style={{background:'#3b82f6'}}>Modifier</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="emp-overlay" onClick={() => setShowAddModal(false)}>
          <div className="emp-modal emp-modal-lg" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-head">
              <h3>Ajouter un manager</h3>
              <button className="emp-modal-close" onClick={() => setShowAddModal(false)}>x</button>
            </div>
            <div className="emp-modal-body">
              <form onSubmit={handleAddSubmit} className="emp-form">
                <div className="emp-form-row">
                  <div className="emp-form-group">
                    <label>Nom complet *</label>
                    <input type="text" value={addForm.name} onChange={e=>setAddForm({...addForm,name:e.target.value})} required placeholder="Nom complet"/>
                  </div>
                  <div className="emp-form-group">
                    <label>Identifiant (Username) *</label>
                    <input type="text" value={addForm.username} onChange={e=>setAddForm({...addForm,username:e.target.value})} required placeholder="Ex: manager01"/>
                  </div>
                </div>
                <div className="emp-form-row">
                  <div className="emp-form-group">
                    <label>Mot de passe *</label>
                    <input type="password" value={addForm.password} onChange={e=>setAddForm({...addForm,password:e.target.value})} required placeholder="Minimum 6 caractères" minLength={6}/>
                  </div>
                </div>
                <div className="emp-form-row">
                  <div className="emp-form-group">
                    <label>Département *</label>
                    <select value={addForm.department_id} onChange={e=>setAddForm({...addForm,department_id:e.target.value})} required>
                      <option value="">Sélectionner</option>
                      {departments.map(d=><option key={d.id} value={String(d.id)}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="emp-form-group">
                    <label>Salaire (DH)</label>
                    <input type="number" value={addForm.salary} onChange={e=>setAddForm({...addForm,salary:e.target.value})} placeholder="Ex: 8000"/>
                  </div>
                </div>
                <div className="emp-form-row">
                  <div className="emp-form-group">
                    <label>Date de naissance</label>
                    <input type="date" value={addForm.birth_date} onChange={e=>setAddForm({...addForm,birth_date:e.target.value})}/>
                  </div>
                  <div className="emp-form-group">
                    <label>Téléphone</label>
                    <input type="text" value={addForm.phone} onChange={e=>setAddForm({...addForm,phone:e.target.value})} placeholder="Ex: 0600000000"/>
                  </div>
                </div>
                <div className="emp-form-group">
                  <label>Adresse</label>
                  <textarea rows={2} value={addForm.address} onChange={e=>setAddForm({...addForm,address:e.target.value})} placeholder="Adresse complète"/>
                </div>
                <div className="emp-modal-foot">
                  <button type="button" className="emp-btn-cancel" onClick={() => setShowAddModal(false)}>Annuler</button>
                  <button type="submit" className="emp-btn-ok" style={{background:'#e8533a'}}>Ajouter</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="emp-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="emp-modal emp-modal-sm" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-icon-wrap" style={{background:'#fff1f2',color:'#e8533a'}}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/></svg>
            </div>
            <h4 className="emp-modal-sm-title">{deleteMultiple ? `Supprimer ${selected.length} manager(s) ?` : 'Supprimer le manager ?'}</h4>
            <p className="emp-modal-sm-sub">Cette action est irréversible. {deleteMultiple ? 'Ces managers ne pourront plus se connecter.' : 'Ce manager ne pourra plus se connecter.'}</p>
            <div className="emp-modal-foot" style={{justifyContent:'center'}}>
              <button className="emp-btn-cancel" onClick={() => setShowDeleteModal(false)}>Annuler</button>
              <button className="emp-btn-ok" style={{background:'#e8533a'}} onClick={handleDelete}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Managers;
