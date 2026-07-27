import React, { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './Employees.css';

const API = 'http://localhost:8000';
const COLORS = ['#e8533a','#3b82f6','#22c55e','#a855f7','#14b8a6','#f97316','#eab308'];
const PER_PAGE = 10;

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeDetails, setEmployeeDetails] = useState({ leaves: [], certificates: [], contracts: [] });
  const [deleteId, setDeleteId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [selected, setSelected] = useState([]);
  const [deleteMultiple, setDeleteMultiple] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [currentEmployee, setCurrentEmployee] = useState({
    first_name:'', last_name:'', email:'', cin:'', birth_date:'',
    phone:'', address:'', hire_date:'', department_id:'', position_id:'',
    salary:'', status:'active', photo:''
  });

  useEffect(() => {
    fetchEmployees();
    axiosInstance.get('/departments').then(r => setDepartments(r.data)).catch(()=>{});
    axiosInstance.get('/positions').then(r => setPositions(r.data)).catch(()=>{});
  }, []);

  const fetchEmployees = () => axiosInstance.get('/employees').then(r => setEmployees(r.data)).catch(()=>{});

  const filtered = employees.filter(e => {
    const name = `${e.first_name} ${e.last_name}`.toLowerCase();
    const matchSearch = name.includes(search.toLowerCase()) || (e.email||'').toLowerCase().includes(search.toLowerCase()) || (e.cin||'').toLowerCase().includes(search.toLowerCase());
    const matchDept = !filterDept || String(e.department_id) === filterDept;
    const matchStatus = !filterStatus || e.status === filterStatus;
    return matchSearch && matchDept && matchStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    try {
      const fd = new FormData();
      Object.keys(currentEmployee).forEach(k => { if (currentEmployee[k] !== null && currentEmployee[k] !== '') fd.append(k, currentEmployee[k]); });
      if (photoFile) fd.append('photo_file', photoFile);
      if (editMode) { fd.append('_method','PUT'); await axiosInstance.post(`/employees/${currentEmployee.id}`, fd); }
      else { await axiosInstance.post('/employees', fd); }
      fetchEmployees(); handleClose();
    } catch(err) { alert('Erreur: '+(err.response?.data?.message||err.message)); }
  };

  const handleViewDetails = async (emp) => {
    setSelectedEmployee(emp); setShowDetailsModal(true);
    try {
      const [lr,cr,conr] = await Promise.all([axiosInstance.get('/leaves'),axiosInstance.get('/certificates'),axiosInstance.get('/contracts')]);
      setEmployeeDetails({ leaves: lr.data.filter(l=>l.employee_id===emp.id), certificates: cr.data.filter(c=>c.employee_id===emp.id), contracts: conr.data.filter(c=>c.employee_id===emp.id) });
    } catch{}
  };

  const handleQuickAction = (type, id, action) => { setPendingAction({type,id,action}); setShowConfirmModal(true); };
  const confirmAction = async () => {
    try {
      if (pendingAction.type==='leave') await axiosInstance.patch(`/leaves/${pendingAction.id}/status`,{status:pendingAction.action,admin_comment:pendingAction.action==='approved'?'Approuve':'Rejete'});
      else await axiosInstance.patch(`/certificates/${pendingAction.id}/status`,{status:pendingAction.action,issue_date:pendingAction.action==='issued'?new Date().toISOString().split('T')[0]:null,notes:pendingAction.action==='issued'?'Delivre':'Rejete'});
      handleViewDetails(selectedEmployee); setShowConfirmModal(false); setPendingAction(null);
    } catch{}
  };

  const toDateInput = (val) => val ? val.split('T')[0] : '';
  const handleEdit = (emp) => {
    const deptId = emp.department_id ? String(emp.department_id) : (emp.department?.id ? String(emp.department.id) : '');
    const posId  = emp.position_id   ? String(emp.position_id)   : (emp.position?.id   ? String(emp.position.id)   : '');
    setCurrentEmployee({
      ...emp,
      birth_date:    toDateInput(emp.birth_date),
      hire_date:     toDateInput(emp.hire_date),
      department_id: deptId,
      position_id:   posId,
    });
    setEditMode(true);
    setShowModal(true);
    if (emp.photo) {
      setPhotoPreview(emp.photo.startsWith('http') ? emp.photo : `${API}${emp.photo}`);
    } else {
      setPhotoPreview(null);
    }
  };
  const handleClose = () => { setShowModal(false); setEditMode(false); setPhotoFile(null); setPhotoPreview(null); setCurrentEmployee({first_name:'',last_name:'',email:'',cin:'',birth_date:'',phone:'',address:'',hire_date:'',department_id:'',position_id:'',salary:'',status:'active',photo:''}); };
  const handlePhotoChange = (e) => { const f=e.target.files[0]; if(f){setPhotoFile(f);const r=new FileReader();r.onloadend=()=>setPhotoPreview(r.result);r.readAsDataURL(f);} };

  const getAvatar = (emp, i) => {
    const src = emp.photo ? (emp.photo.startsWith('http') ? emp.photo : `${API}${emp.photo}`) : null;
    if (src) return <img src={src} alt={emp.first_name} className="emp-av-img"/>;
    return <div className="emp-av-init" style={{background: COLORS[i % COLORS.length]}}>{emp.first_name?.charAt(0)}{emp.last_name?.charAt(0)}</div>;
  };

  const statusLabel = (s) => ({pending:'En attente',approved:'Approuve',rejected:'Rejete',issued:'Delivre',active:'Actif',inactive:'Inactif'}[s]||s);
  const statusCls   = (s) => ({pending:'sb-pending',approved:'sb-approved',rejected:'sb-rejected',issued:'sb-issued',active:'sb-active',inactive:'sb-inactive'}[s]||'');

  const clearFilters = () => { setSearch(''); setFilterDept(''); setFilterStatus(''); setPage(1); };

  const toggleSelect = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const toggleAll = () => setSelected(s => s.length === paginated.length ? [] : paginated.map(e => e.id));
  const allChecked = paginated.length > 0 && paginated.every(e => selected.includes(e.id));

  const handleDeleteMultiple = async () => {
    try {
      await Promise.all(selected.map(id => axiosInstance.delete(`/employees/${id}`)));
      setSelected([]);
      fetchEmployees();
      setShowDeleteModal(false);
    } catch(err) { alert('Erreur lors de la suppression'); }
  };

  return (
    <div className="emp-page">
      {/* Header */}
      <div className="emp-header">
        <div>
          <h1 className="emp-title">Gestion des Employes</h1>
          <p className="emp-sub">{employees.length} employes au total</p>
        </div>
        <button className="emp-btn-add" onClick={() => setShowModal(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Ajouter un employe
        </button>
        {selected.length > 0 && (
          <button className="emp-btn-del-sel" onClick={() => { setDeleteMultiple(true); setShowDeleteModal(true); }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/></svg>
            Supprimer la sélection ({selected.length})
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="emp-filters">
        <div className="emp-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input placeholder="Rechercher par nom, email, CIN..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
          {search && <button className="emp-search-clear" onClick={()=>{setSearch('');setPage(1);}}>x</button>}
        </div>
        <select className="emp-select" value={filterDept} onChange={e=>{setFilterDept(e.target.value);setPage(1);}}>
          <option value="">Tous les departements</option>
          {departments.map(d=><option key={d.id} value={String(d.id)}>{d.name}</option>)}
        </select>
        <select className="emp-select" value={filterStatus} onChange={e=>{setFilterStatus(e.target.value);setPage(1);}}>
          <option value="">Tous les statuts</option>
          <option value="active">Actif</option>
          <option value="inactive">Inactif</option>
        </select>
        {(search||filterDept||filterStatus) && <button className="emp-clear-btn" onClick={clearFilters}>Effacer filtres</button>}
      </div>

      {/* Table */}
      <div className="emp-table-wrap">
        <table className="emp-table">
          <thead>
            <tr>
              <th style={{width:44}}>
                <input type="checkbox" className="emp-check" checked={allChecked} onChange={toggleAll}/>
              </th>
              <th>AVATAR</th>
              <th>NOM</th>
              <th>ID</th>
              <th>POSTE</th>
              <th>DEPARTEMENT</th>
              <th>TELEPHONE</th>
              <th>STATUT</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={9}>
                <div className="emp-empty">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                  <p>Aucun employe trouve</p>
                </div>
              </td></tr>
            ) : paginated.map((emp, i) => (
              <tr key={emp.id} className={`emp-row${selected.includes(emp.id) ? ' emp-row-selected' : ''}`} onClick={() => handleViewDetails(emp)}>
                <td onClick={e=>e.stopPropagation()}>
                  <input type="checkbox" className="emp-check" checked={selected.includes(emp.id)} onChange={() => toggleSelect(emp.id)}/>
                </td>
                <td>
                  <div className="emp-av-wrap">{getAvatar(emp, (page-1)*PER_PAGE+i)}</div>
                </td>
                <td>
                  <div className="emp-name-col">
                    <span className="emp-fullname">{emp.first_name} {emp.last_name}</span>
                    <span className="emp-email">{emp.email}</span>
                  </div>
                </td>
                <td><span className="emp-id">EMP{String(emp.id).padStart(3,'0')}</span></td>
                <td>{emp.position?.title || <span className="emp-dash"></span>}</td>
                <td>{emp.department?.name || <span className="emp-dash"></span>}</td>
                <td>{emp.phone || <span className="emp-dash"></span>}</td>
                <td><span className={`emp-badge ${statusCls(emp.status)}`}>{statusLabel(emp.status)}</span></td>
                <td onClick={e=>e.stopPropagation()}>
                  <div className="emp-actions">
                    <button className="emp-act-btn" title="Modifier" onClick={()=>handleEdit(emp)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button className="emp-act-btn emp-act-del" title="Supprimer" onClick={()=>{setDeleteId(emp.id);setDeleteMultiple(false);setShowDeleteModal(true);}}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="emp-pagination">
          <span className="emp-pag-info">Affichage {Math.min((page-1)*PER_PAGE+1, filtered.length)}{Math.min(page*PER_PAGE, filtered.length)} sur {filtered.length} resultats</span>
          <div className="emp-pag-btns">
            <button className="emp-pag-btn" disabled={page===1} onClick={()=>setPage(p=>p-1)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="15,18 9,12 15,6"/></svg>
            </button>
            {Array.from({length:totalPages},(_,i)=>i+1).filter(p=>p===1||p===totalPages||Math.abs(p-page)<=1).reduce((acc,p,idx,arr)=>{
              if(idx>0&&arr[idx-1]!==p-1) acc.push('...');
              acc.push(p); return acc;
            },[]).map((p,i)=>
              p==='...' ? <span key={`d${i}`} className="emp-pag-dots">...</span> :
              <button key={p} className={`emp-pag-btn${page===p?' emp-pag-active':''}`} onClick={()=>setPage(p)}>{p}</button>
            )}
            <button className="emp-pag-btn" disabled={page===totalPages} onClick={()=>setPage(p=>p+1)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="9,18 15,12 9,6"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedEmployee && (
        <div className="emp-overlay" onClick={()=>setShowDetailsModal(false)}>
          <div className="emp-modal emp-modal-lg" onClick={e=>e.stopPropagation()}>
            <div className="emp-modal-head">
              <div style={{display:'flex',alignItems:'center',gap:14}}>
                <div className="emp-av-wrap">{getAvatar(selectedEmployee, 0)}</div>
                <div>
                  <h3 style={{margin:0,fontSize:17,fontWeight:800,color:'#1a1a4e'}}>{selectedEmployee.first_name} {selectedEmployee.last_name}</h3>
                  <span style={{fontSize:12,color:'#888'}}>{selectedEmployee.position?.title||''}  {selectedEmployee.department?.name||''}</span>
                </div>
              </div>
              <button className="emp-modal-close" onClick={()=>setShowDetailsModal(false)}>x</button>
            </div>
            <div className="emp-modal-body">
              <div className="emp-detail-grid">
                {[['Email',selectedEmployee.email],['Telephone',selectedEmployee.phone],['CIN',selectedEmployee.cin],['Adresse',selectedEmployee.address],['Embauche',selectedEmployee.hire_date?new Date(selectedEmployee.hire_date).toLocaleDateString('fr-FR'):''],['Salaire',selectedEmployee.salary?`${selectedEmployee.salary} DH`:'']].map(([l,v])=>(
                  <div key={l} className="emp-detail-item"><span className="emp-detail-lbl">{l}</span><span className="emp-detail-val">{v||''}</span></div>
                ))}
              </div>
              {[{title:'Conges',items:employeeDetails.leaves,type:'leave',render:l=>`${l.type}  ${new Date(l.start_date).toLocaleDateString('fr-FR')}  ${new Date(l.end_date).toLocaleDateString('fr-FR')}`,pendingAction:'approved',pendingLabel:'Accepter',rejectAction:'rejected'},{title:'Certificats',items:employeeDetails.certificates,type:'certificate',render:c=>`${c.type}  ${new Date(c.request_date).toLocaleDateString('fr-FR')}`,pendingAction:'issued',pendingLabel:'Delivrer',rejectAction:'rejected'},{title:'Contrats',items:employeeDetails.contracts,type:'contract',render:c=>`${c.type}  ${c.position||''}`,pendingAction:null}].map(sec=>(
                <div key={sec.title} className="emp-detail-section">
                  <h5>{sec.title} ({sec.items.length})</h5>
                  {sec.items.length===0?<p className="emp-detail-empty">Aucun element</p>:sec.items.map(item=>(
                    <div key={item.id} className="emp-detail-row">
                      <span>{sec.render(item)}</span>
                      <div style={{display:'flex',alignItems:'center',gap:8}}>
                        <span className={`emp-badge ${statusCls(item.status)}`}>{statusLabel(item.status)}</span>
                        {sec.pendingAction && item.status==='pending' && <>
                          <button className="emp-act-sm emp-act-sm-ok" onClick={()=>handleQuickAction(sec.type,item.id,sec.pendingAction)}>{sec.pendingLabel}</button>
                          <button className="emp-act-sm emp-act-sm-no" onClick={()=>handleQuickAction(sec.type,item.id,sec.rejectAction)}>Refuser</button>
                        </>}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="emp-modal-foot"><button className="emp-btn-cancel" onClick={()=>setShowDetailsModal(false)}>Fermer</button></div>
          </div>
        </div>
      )}

      {/* Confirm Action */}
      {showConfirmModal && (
        <div className="emp-overlay" onClick={()=>setShowConfirmModal(false)}>
          <div className="emp-modal emp-modal-sm" onClick={e=>e.stopPropagation()}>
            <div className="emp-modal-icon-wrap" style={{background:pendingAction?.action==='approved'||pendingAction?.action==='issued'?'#f0fdf4':'#fff1f2',color:pendingAction?.action==='approved'||pendingAction?.action==='issued'?'#22c55e':'#e8533a'}}>
              {pendingAction?.action==='approved'||pendingAction?.action==='issued'?<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="28" height="28"><polyline points="20,6 9,17 4,12"/></svg>:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="28" height="28"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>}
            </div>
            <h4 className="emp-modal-sm-title">Confirmer l'action</h4>
            <p className="emp-modal-sm-sub">{pendingAction?.action==='approved'?'Approuver ce conge ?':pendingAction?.action==='issued'?'Delivrer ce certificat ?':'Refuser cette demande ?'}</p>
            <div className="emp-modal-foot" style={{justifyContent:'center'}}>
              <button className="emp-btn-cancel" onClick={()=>setShowConfirmModal(false)}>Annuler</button>
              <button className="emp-btn-ok" style={{background:pendingAction?.action==='approved'||pendingAction?.action==='issued'?'#22c55e':'#e8533a'}} onClick={confirmAction}>Confirmer</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="emp-overlay" onClick={()=>setShowDeleteModal(false)}>
          <div className="emp-modal emp-modal-sm" onClick={e=>e.stopPropagation()}>
            <div className="emp-modal-icon-wrap" style={{background:'#fff1f2',color:'#e8533a'}}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/></svg>
            </div>
            <h4 className="emp-modal-sm-title">{deleteMultiple ? `Supprimer ${selected.length} employé(s) ?` : "Supprimer l'employe ?"}</h4>
            <p className="emp-modal-sm-sub">{deleteMultiple ? 'Ces employés ne pourront plus se connecter.' : 'Cette action est irreversible.'}</p>
            <div className="emp-modal-foot" style={{justifyContent:'center'}}>
              <button className="emp-btn-cancel" onClick={()=>setShowDeleteModal(false)}>Annuler</button>
              <button className="emp-btn-ok" style={{background:'#e8533a'}} onClick={deleteMultiple ? handleDeleteMultiple : async()=>{await axiosInstance.delete(`/employees/${deleteId}`);fetchEmployees();setShowDeleteModal(false);}}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="emp-overlay" onClick={handleClose}>
          <div className="emp-modal emp-modal-lg" onClick={e=>e.stopPropagation()}>
            <div className="emp-modal-head">
              <h3>{editMode?'Modifier':'Ajouter'} un employe</h3>
              <button className="emp-modal-close" onClick={handleClose}>x</button>
            </div>
            <div className="emp-modal-body">
              <form onSubmit={handleSubmit} className="emp-form">
                <div className="emp-form-row">
                  <div className="emp-form-group"><label>Prenom *</label><input type="text" value={currentEmployee.first_name} onChange={e=>setCurrentEmployee({...currentEmployee,first_name:e.target.value})} required placeholder="Prenom"/></div>
                  <div className="emp-form-group"><label>Nom *</label><input type="text" value={currentEmployee.last_name} onChange={e=>setCurrentEmployee({...currentEmployee,last_name:e.target.value})} required placeholder="Nom"/></div>
                </div>
                <div className="emp-form-row">
                  <div className="emp-form-group"><label>Email</label><input type="email" value={currentEmployee.email} onChange={e=>setCurrentEmployee({...currentEmployee,email:e.target.value})} placeholder="email@exemple.com"/></div>
                  <div className="emp-form-group"><label>CIN *</label><input type="text" value={currentEmployee.cin} onChange={e=>setCurrentEmployee({...currentEmployee,cin:e.target.value})} required placeholder="AB123456"/></div>
                </div>
                <div className="emp-form-row">
                  <div className="emp-form-group"><label>Telephone *</label><input type="text" value={currentEmployee.phone} onChange={e=>setCurrentEmployee({...currentEmployee,phone:e.target.value})} required placeholder="0600000000"/></div>
                  <div className="emp-form-group"><label>Date de naissance *</label><input type="date" value={currentEmployee.birth_date} onChange={e=>setCurrentEmployee({...currentEmployee,birth_date:e.target.value})} required/></div>
                </div>
                <div className="emp-form-row">
                  <div className="emp-form-group"><label>Date d'embauche *</label><input type="date" value={currentEmployee.hire_date} onChange={e=>setCurrentEmployee({...currentEmployee,hire_date:e.target.value})} required/></div>
                  <div className="emp-form-group"><label>Salaire (DH) *</label><input type="number" value={currentEmployee.salary} onChange={e=>setCurrentEmployee({...currentEmployee,salary:e.target.value})} required placeholder="5000"/></div>
                </div>
                <div className="emp-form-group"><label>Adresse *</label><textarea rows={2} value={currentEmployee.address} onChange={e=>setCurrentEmployee({...currentEmployee,address:e.target.value})} required placeholder="Adresse complete"/></div>
                <div className="emp-form-row">
                  <div className="emp-form-group"><label>Departement</label>
                    <select value={currentEmployee.department_id} onChange={e => setCurrentEmployee({...currentEmployee, department_id: e.target.value, position_id: ''})}>
                      <option value="">Selectionner</option>
                      {departments.map(d=><option key={d.id} value={String(d.id)}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="emp-form-group"><label>Poste</label>
                    <select value={currentEmployee.position_id} onChange={e=>setCurrentEmployee({...currentEmployee,position_id:e.target.value})}>
                      <option value="">Selectionner</option>
                      {positions
                        .filter(p => !currentEmployee.department_id || String(p.department_id) === String(currentEmployee.department_id))
                        .map(p=><option key={p.id} value={String(p.id)}>{p.title}</option>)}
                    </select>
                  </div>
                </div>
                <div className="emp-form-row">
                  <div className="emp-form-group"><label>Statut</label>
                    <select value={currentEmployee.status} onChange={e=>setCurrentEmployee({...currentEmployee,status:e.target.value})}>
                      <option value="active">Actif</option>
                      <option value="inactive">Inactif</option>
                    </select>
                  </div>
                  <div className="emp-form-group"><label>Photo</label>
                    <div style={{display:'flex',alignItems:'center',gap:12}}>
                      {photoPreview
                        ? <img src={photoPreview} alt="preview" style={{width:52,height:52,borderRadius:'50%',objectFit:'cover',border:'2px solid #e8533a',flexShrink:0}}/>
                        : <div style={{width:52,height:52,borderRadius:'50%',background:'#f0f0f0',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5" width="22" height="22"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                          </div>
                      }
                      <label style={{cursor:'pointer',padding:'7px 14px',border:'1.5px solid #e5e7eb',borderRadius:8,fontSize:13,fontWeight:600,color:'#555',background:'#fff'}}>
                        {photoPreview ? 'Changer' : 'Choisir'}
                        <input type="file" accept="image/*" style={{display:'none'}} onChange={handlePhotoChange}/>
                      </label>
                      {photoPreview && <button type="button" style={{background:'none',border:'none',color:'#aaa',cursor:'pointer',fontSize:18}} onClick={()=>{setPhotoPreview(null);setPhotoFile(null);}}>×</button>}
                    </div>
                  </div>
                </div>
                <div className="emp-modal-foot">
                  <button type="button" className="emp-btn-cancel" onClick={handleClose}>Annuler</button>
                  <button type="submit" className="emp-btn-ok" style={{background:'#e8533a'}}>{editMode?'Modifier':'Ajouter'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;