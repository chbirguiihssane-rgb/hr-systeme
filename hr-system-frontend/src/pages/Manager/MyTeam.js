import { useState, useEffect } from 'react';
import axiosInstance from '../../config/axios';
import './manager-shared.css';

const COLORS = ['#e8533a','#3b82f6','#22c55e','#f97316','#a855f7','#14b8a6'];

const MyTeam = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => { fetchTeam(); }, []);

  const fetchTeam = async () => {
    try {
      const r = await axiosInstance.get('/manager/team');
      setEmployees(r.data.employees || []);
    } catch (e) { console.error(e); }
  };

  const filtered = employees.filter(e =>
    (e.first_name + ' ' + e.last_name).toLowerCase().includes(search.toLowerCase()) ||
    (e.position?.title || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="manager-page">
      <div className="manager-page-header">
        <div>
          <h1 className="manager-page-title">Mon Equipe</h1>
          <p className="manager-page-sub">{employees.length} employe(s) dans votre departement</p>
        </div>
      </div>

      <div className="mgr-filters">
        <div className="mgr-search-wrap">
          <input placeholder="Rechercher un employe..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mgr-card">
          <div className="mgr-empty">
            Aucun employe trouve
          </div>
        </div>
      ) : (
        <div className="mgr-emp-grid">
          {filtered.map((emp, i) => {
            const name = emp.first_name + ' ' + emp.last_name;
            const photoSrc = emp.photo ? (emp.photo.startsWith('http') ? emp.photo : 'http://localhost:8000' + emp.photo) : null;
            return (
              <div key={emp.id} className="mgr-emp-card" onClick={() => setSelected(emp)}>
                <div className="mgr-emp-photo">
                  {photoSrc
                    ? <img src={photoSrc} alt={name} />
                    : name.charAt(0).toUpperCase()
                  }
                </div>
                <div className="mgr-emp-name">{name}</div>
                <div className="mgr-emp-pos">{emp.position?.title || '--'}</div>
                <div className="mgr-emp-meta">📧 {emp.email}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <div className="mgr-modal-overlay" onClick={() => setSelected(null)}>
          <div className="mgr-modal mgr-modal-lg" onClick={e => e.stopPropagation()}>
            <div className="mgr-modal-header">
              <h3>Profil Employe</h3>
              <button className="mgr-modal-close" onClick={() => setSelected(null)}>×</button>
            </div>
            <div className="mgr-modal-body">
              <div style={{ textAlign:'center', marginBottom:20 }}>
                <div style={{ width:80, height:80, borderRadius:'50%', margin:'0 auto 12px', overflow:'hidden',
                  background:'linear-gradient(135deg,#e8533a,#1a1a4e)', display:'flex', alignItems:'center',
                  justifyContent:'center', fontSize:32, color:'#fff', fontWeight:700 }}>
                  {selected.photo
                    ? <img src={selected.photo.startsWith('http') ? selected.photo : 'http://localhost:8000' + selected.photo}
                        alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                    : (selected.first_name?.charAt(0) || '?')
                  }
                </div>
                <div style={{ fontSize:18, fontWeight:700, color:'#1a1a4e' }}>{selected.first_name} {selected.last_name}</div>
                <div style={{ fontSize:13, color:'#888' }}>{selected.position?.title}</div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                {[
                  { label:'CIN',            value: selected.cin },
                  { label:'Email',          value: selected.email },
                  { label:'Telephone',      value: selected.phone },
                  { label:'Departement',    value: selected.department?.name },
                  { label:"Date d'embauche", value: selected.hire_date ? new Date(selected.hire_date).toLocaleDateString('fr-FR') : '--' },
                  { label:'Statut',         value: selected.status || 'active' },
                ].map((item, i) => (
                  <div key={i} className="mgr-info-row">
                    <div>
                      <span className="mgr-info-label">{item.label}</span>
                      <span className="mgr-info-value">{item.value || '--'}</span>
                    </div>
                  </div>
                ))}
              </div>
              {selected.address && (
                <div className="mgr-info-row" style={{ marginTop:10 }}>
                  <div>
                    <span className="mgr-info-label">Adresse</span>
                    <span className="mgr-info-value">{selected.address}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="mgr-modal-footer">
              <button className="btn-mgr-secondary" onClick={() => setSelected(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyTeam;
