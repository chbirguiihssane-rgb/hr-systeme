import { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './Departments.css';

const API = 'http://localhost:8000';
const COLORS = ['#e8533a','#3b82f6','#22c55e','#a855f7','#14b8a6','#f97316','#eab308'];
const BG_COLORS = ['#e8f4ff','#f0fdf4','#fff7ed','#fdf4ff','#f0fdfa','#fff1f2','#fefce8'];
const DEPT_ICONS = [
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>,
];

const Avatar = ({ emp, idx, size = 48 }) => {
  const src = emp.photo ? (emp.photo.startsWith('http') ? emp.photo : `${API}${emp.photo}`) : null;
  const style = { width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 };
  const name = encodeURIComponent((emp.first_name || '') + ' ' + (emp.last_name || ''));
  const bgColors = ['e8533a','3b82f6','22c55e','a855f7','14b8a6','f97316','eab308'];
  const bg = bgColors[idx % bgColors.length];
  const avatarSrc = src || `https://ui-avatars.com/api/?name=${name}&background=${bg}&color=fff&size=${size * 2}&bold=true`;
  return <img src={avatarSrc} alt={emp.first_name} style={style} />;
};

const ManagerCard = ({ manager, idx }) => (
  <div className="org-manager-card">
    <div className="org-manager-crown">
      <svg viewBox="0 0 24 24" fill="#f97316" width="18" height="18"><polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9"/></svg>
    </div>
    <Avatar emp={manager} idx={idx} size={72} />
    <div className="org-manager-name">{manager.first_name} {manager.last_name}</div>
    <div className="org-manager-role">{manager.position?.title || 'Manager'}</div>
    <span className="org-badge-manager">Manager</span>
  </div>
);

const EmpCard = ({ emp, idx }) => (
  <div className="org-emp-card">
    <Avatar emp={emp} idx={idx} size={44} />
    <div className="org-emp-name">{emp.first_name} {emp.last_name}</div>
    <div className="org-emp-role">{emp.position?.title || ''}</div>
  </div>
);

const OrgModal = ({ dept, employees, onClose }) => {
  const manager = dept.manager_employee;
  const members = employees.filter(e =>
    String(e.department_id) === String(dept.id) &&
    (!manager || String(e.id) !== String(manager.id))
  );

  // Group by position
  const byPosition = {};
  members.forEach(e => {
    const key = e.position?.title || 'Sans poste';
    if (!byPosition[key]) byPosition[key] = [];
    byPosition[key].push(e);
  });
  const posGroups = Object.entries(byPosition);

  return (
    <div className="org-overlay" onClick={onClose}>
      <div className="org-modal" onClick={e => e.stopPropagation()}>
        <div className="org-modal-head">
          <div>
            <h3 className="org-modal-title">{dept.name}</h3>
            <span className="org-modal-sub">{members.length + (manager ? 1 : 0)} employe{(members.length + (manager ? 1 : 0)) !== 1 ? 's' : ''}</span>
          </div>
          <button className="org-close-btn" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="18" height="18"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div className="org-modal-body">
          {/* Manager row */}
          <div className="org-level org-level-top">
            {manager ? (
              <ManagerCard manager={manager} idx={0} />
            ) : (
              <div className="org-no-manager">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="32" height="32"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                <span>Aucun manager assigné</span>
              </div>
            )}
          </div>

          {/* Connector line */}
          {manager && members.length > 0 && (
            <div className="org-connector">
              <div className="org-line-v" />
              <div className="org-line-h" />
            </div>
          )}

          {/* Employees by position */}
          {posGroups.length > 0 ? (
            <div className="org-levels-wrap">
              {posGroups.map(([posTitle, emps], gi) => (
                <div key={posTitle} className="org-position-group">
                  <div className="org-pos-label">{posTitle}</div>
                  <div className="org-level">
                    {emps.map((emp, i) => <EmpCard key={emp.id} emp={emp} idx={gi * 10 + i + 1} />)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="org-empty-emps">Aucun employe dans ce departement</div>
          )}
        </div>
      </div>
    </div>
  );
};

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showOrgModal, setShowOrgModal] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [current, setCurrent] = useState({ name: '', description: '' });

  useEffect(() => {
    fetchDepartments();
    axiosInstance.get('/employees').then(r => setEmployees(r.data)).catch(() => {});
  }, []);

  const fetchDepartments = () => axiosInstance.get('/departments').then(r => {
    // Attach manager_employee from employees list for each dept
    setDepartments(r.data);
  }).catch(() => {});

  const getDeptWithManager = (dept) => {
    // Find manager employee: employee whose position title contains 'manager' or 'directeur' or 'chef', in this dept
    const deptEmps = employees.filter(e => String(e.department_id) === String(dept.id));
    const mgr = deptEmps.find(e => {
      const t = (e.position?.title || '').toLowerCase();
      return t.includes('manager') || t.includes('directeur') || t.includes('chef') || t.includes('head') || t.includes('responsable');
    }) || (deptEmps.length > 0 ? deptEmps[0] : null);
    return { ...dept, manager_employee: mgr };
  };

  const handleCardClick = (dept) => {
    setSelectedDept(getDeptWithManager(dept));
    setShowOrgModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) await axiosInstance.put(`/departments/${current.id}`, current);
      else await axiosInstance.post('/departments', current);
      fetchDepartments(); handleClose();
    } catch {}
  };

  const handleClose = () => { setShowModal(false); setEditMode(false); setCurrent({ name: '', description: '' }); };

  const filtered = departments.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    (d.description || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="emp-page">
      <div className="emp-header">
        <div>
          <h1 className="emp-title">Gestion des Departements</h1>
          <p className="emp-sub">{departments.length} departements au total</p>
        </div>
        <button className="emp-btn-add" onClick={() => setShowModal(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="15" height="15"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Ajouter un departement
        </button>
      </div>

      <div className="dept-search-wrap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input className="dept-search" placeholder="Rechercher un departement..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="dept-grid">
        {filtered.length === 0 ? (
          <div className="emp-empty" style={{gridColumn:'1/-1'}}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            <p>Aucun departement</p>
          </div>
        ) : filtered.map((dept, i) => {
          const deptEmps = employees.filter(e => String(e.department_id) === String(dept.id));
          return (
            <div key={dept.id} className="dept-card" onClick={() => handleCardClick(dept)}>
              <div className="dept-card-top" style={{ background: BG_COLORS[i % BG_COLORS.length] }}>
                <div className="dept-icon-wrap" style={{ color: COLORS[i % COLORS.length] }}>
                  {DEPT_ICONS[i % DEPT_ICONS.length]}
                </div>
                <div className="dept-emp-pill">{deptEmps.length} emp.</div>
              </div>
              <div className="dept-card-body">
                <div className="dept-card-name">{dept.name}</div>
                <div className="dept-card-desc">{dept.description || 'Aucune description'}</div>
                <div className="dept-card-footer">
                  <span className="dept-org-hint">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><rect x="9" y="2" width="6" height="4" rx="1"/><rect x="2" y="16" width="6" height="4" rx="1"/><rect x="16" y="16" width="6" height="4" rx="1"/><line x1="12" y1="6" x2="12" y2="12"/><line x1="5" y1="16" x2="5" y2="12"/><line x1="19" y1="16" x2="19" y2="12"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    Voir organigramme
                  </span>
                  <div className="dept-actions" onClick={e => e.stopPropagation()}>
                    <button className="emp-act-btn" title="Modifier" onClick={() => { setCurrent(dept); setEditMode(true); setShowModal(true); }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button className="emp-act-btn emp-act-del" title="Supprimer" onClick={() => { setDeleteId(dept.id); setShowDeleteModal(true); }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2"/></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Org Chart Modal */}
      {showOrgModal && selectedDept && (
        <OrgModal dept={selectedDept} employees={employees} onClose={() => setShowOrgModal(false)} />
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="emp-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="emp-modal emp-modal-sm" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-icon-wrap" style={{ background: '#fff1f2', color: '#e8533a' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/></svg>
            </div>
            <h4 className="emp-modal-sm-title">Supprimer ce departement ?</h4>
            <p className="emp-modal-sm-sub">Cette action est irreversible.</p>
            <div className="emp-modal-foot" style={{ justifyContent: 'center' }}>
              <button className="emp-btn-cancel" onClick={() => setShowDeleteModal(false)}>Annuler</button>
              <button className="emp-btn-ok" style={{ background: '#e8533a' }} onClick={async () => { await axiosInstance.delete(`/departments/${deleteId}`); fetchDepartments(); setShowDeleteModal(false); }}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="emp-overlay" onClick={handleClose}>
          <div className="emp-modal" onClick={e => e.stopPropagation()}>
            <div className="emp-modal-head">
              <h3>{editMode ? 'Modifier' : 'Ajouter'} un departement</h3>
              <button className="emp-modal-close" onClick={handleClose}>x</button>
            </div>
            <div className="emp-modal-body">
              <form onSubmit={handleSubmit} className="emp-form">
                <div className="emp-form-group"><label>Nom du departement *</label><input type="text" value={current.name} onChange={e => setCurrent({ ...current, name: e.target.value })} placeholder="Ex: IT, RH, Finance..." required /></div>
                <div className="emp-form-group"><label>Description</label><textarea rows={3} value={current.description} onChange={e => setCurrent({ ...current, description: e.target.value })} placeholder="Description..." /></div>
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

export default Departments;