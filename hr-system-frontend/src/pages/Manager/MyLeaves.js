import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../config/axios';
import './manager-shared.css';

const statusBadge = (s) => {
  if (s === 'pending')  return { text: 'En attente', cls: 'mgr-badge-pending' };
  if (s === 'approved') return { text: 'Approuve',   cls: 'mgr-badge-approved' };
  return { text: 'Rejete', cls: 'mgr-badge-rejected' };
};

const MyLeaves = () => {
  const navigate = useNavigate();
  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    axiosInstance.get('/user/employee-profile').then(r => {
      const empId = r.data.employee?.id;
      if (empId) {
        axiosInstance.get('/leaves').then(lr => {
          setLeaves((lr.data.leaves || []).filter(l => l.employee_id === empId));
        }).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  return (
    <div className="manager-page">
      <div className="manager-page-header">
        <div>
          <h1 className="manager-page-title">Mes Conges</h1>
          <p className="manager-page-sub">{leaves.length} demande(s) au total</p>
        </div>
        <button className="btn-mgr-primary" onClick={() => navigate('/manager/leaves/create')}>
          + Nouvelle demande
        </button>
      </div>

      {leaves.length === 0 ? (
        <div className="mgr-card">
          <div className="mgr-empty">
            Aucune demande de conge
          </div>
        </div>
      ) : (
        <div className="mgr-table-wrap">
          <table className="mgr-table">
            <thead>
              <tr><th>Type</th><th>Debut</th><th>Fin</th><th>Duree</th><th>Raison</th><th>Statut</th><th>Commentaire</th></tr>
            </thead>
            <tbody>
              {leaves.map(l => {
                const s = statusBadge(l.status);
                return (
                  <tr key={l.id}>
                    <td style={{ fontWeight:600 }}>{l.type || '--'}</td>
                    <td>{l.start_date ? new Date(l.start_date).toLocaleDateString('fr-FR') : '--'}</td>
                    <td>{l.end_date   ? new Date(l.end_date).toLocaleDateString('fr-FR')   : '--'}</td>
                    <td>{l.days ? l.days + ' j' : '--'}</td>
                    <td style={{ maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      {l.reason || '--'}
                    </td>
                    <td><span className={'mgr-badge ' + s.cls}>{s.text}</span></td>
                    <td style={{ color:'#888', fontSize:12 }}>{l.admin_comment || '--'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyLeaves;
