import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../config/axios';
import './manager-shared.css';

const statusBadge = (s) => {
  if (s === 'pending')  return { text: 'En attente', cls: 'mgr-badge-pending' };
  if (s === 'issued')   return { text: 'Delivre',    cls: 'mgr-badge-issued' };
  return { text: 'Rejete', cls: 'mgr-badge-rejected' };
};

const MyCertificates = () => {
  const navigate = useNavigate();
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    axiosInstance.get('/manager/my-certificates').then(r => setCertificates(r.data || [])).catch(() => {});
  }, []);

  return (
    <div className="manager-page">
      <div className="manager-page-header">
        <div>
          <h1 className="manager-page-title">Mes Certificats</h1>
          <p className="manager-page-sub">{certificates.length} demande(s) au total</p>
        </div>
        <button className="btn-mgr-primary" onClick={() => navigate('/manager/certificates/create')}>
          + Nouvelle demande
        </button>
      </div>

      {certificates.length === 0 ? (
        <div className="mgr-card">
          <div className="mgr-empty">
            Aucune demande de certificat
          </div>
        </div>
      ) : (
        <div className="mgr-table-wrap">
          <table className="mgr-table">
            <thead>
              <tr><th>Type</th><th>Date demande</th><th>Objectif</th><th>Statut</th><th>Commentaire</th></tr>
            </thead>
            <tbody>
              {certificates.map(c => {
                const s = statusBadge(c.status);
                return (
                  <tr key={c.id}>
                    <td style={{ fontWeight:600 }}>{c.type || '--'}</td>
                    <td>{c.created_at ? new Date(c.created_at).toLocaleDateString('fr-FR') : '--'}</td>
                    <td style={{ maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      {c.purpose || '--'}
                    </td>
                    <td><span className={'mgr-badge ' + s.cls}>{s.text}</span></td>
                    <td style={{ color:'#888', fontSize:12 }}>{c.admin_comment || '--'}</td>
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

export default MyCertificates;
