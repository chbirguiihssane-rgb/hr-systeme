import { useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import './OrganizationChart.css';

const API = 'http://localhost:8000';

const OrganizationChart = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [manager, setManager] = useState(null);

  useEffect(() => { fetchDepartments(); }, []);

  const fetchDepartments = async () => {
    try { const r = await axiosInstance.get('/departments'); setDepartments(r.data); }
    catch (e) { console.error(e); }
  };

  const handleDeptClick = async (dept) => {
    setSelectedDept(dept);
    try {
      const empR = await axiosInstance.get('/employees');
      setEmployees(empR.data.filter(e => e.department_id === dept.id));
      const mgrR = await axiosInstance.get(`/departments/${dept.id}/manager`);
      setManager(mgrR.data.manager);
    } catch (e) { console.error(e); }
  };

  const groupByPosition = () => {
    const g = {};
    employees.forEach(emp => {
      const pos = emp.position?.title || 'Sans poste';
      if (!g[pos]) g[pos] = [];
      g[pos].push(emp);
    });
    return g;
  };

  const Avatar = ({ photo, name, size = 64 }) => (
    <div style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', border: '2.5px solid #e8533a', flexShrink: 0, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {photo
        ? <img src={photo.startsWith('http') ? photo : `${API}${photo}`} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <svg viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5" width={size * 0.5} height={size * 0.5}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
      }
    </div>
  );

  if (!selectedDept) {
    return (
      <div className="org-page">
        <div className="org-header">
          <h1 className="org-title">Organigramme</h1>
          <p className="org-sub">Sélectionnez un département pour voir sa structure</p>
        </div>
        <div className="org-dept-grid">
          {departments.map(dept => (
            <button key={dept.id} className="org-dept-card" onClick={() => handleDeptClick(dept)}>
              <div className="org-dept-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="#e8533a" strokeWidth="1.8" width="28" height="28"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
              </div>
              <div className="org-dept-name">{dept.name}</div>
              <div className="org-dept-arrow">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><polyline points="9,18 15,12 9,6"/></svg>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const grouped = groupByPosition();
  const positions = Object.keys(grouped).sort();

  return (
    <div className="org-page">
      <div className="org-header">
        <button className="org-back-btn" onClick={() => { setSelectedDept(null); setEmployees([]); setManager(null); }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><polyline points="15,18 9,12 15,6"/></svg>
          Retour
        </button>
        <h1 className="org-title">{selectedDept.name}</h1>
        <p className="org-sub">Structure hiérarchique du département</p>
      </div>

      <div className="org-hierarchy">
        {/* Manager */}
        <div className="org-level">
          <div className="org-level-label org-level-label-manager">Manager</div>
          <div className="org-level-row">
            <div className="org-emp-card org-manager-card">
              <Avatar photo={manager?.photo} name={manager?.name} size={72} />
              <div className="org-emp-name">{manager?.name || `Manager ${selectedDept.name}`}</div>
              <div className="org-emp-role">Manager</div>
            </div>
          </div>
        </div>

        {/* Ligne */}
        <div className="org-connector" />

        {/* Employés par poste */}
        {positions.map((pos, idx) => (
          <div key={pos} className="org-level">
            <div className="org-level-label">{pos}</div>
            <div className="org-level-row">
              {grouped[pos].map(emp => (
                <div key={emp.id} className="org-emp-card">
                  <Avatar photo={emp.photo} name={emp.first_name} size={56} />
                  <div className="org-emp-name">{emp.first_name} {emp.last_name}</div>
                  <div className="org-emp-role">{emp.position?.title || '—'}</div>
                </div>
              ))}
            </div>
            {idx < positions.length - 1 && <div className="org-level-sep" />}
          </div>
        ))}

        {employees.length === 0 && (
          <div className="org-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5" width="40" height="40"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <p>Aucun employé dans ce département</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrganizationChart;
