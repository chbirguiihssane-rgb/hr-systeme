import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../config/axios';
import './CreateCertificate.css';

const CERT_TYPES = ["Certificat de travail","Attestation de salaire","Certificat de stage","Attestation d'emploi","Autre"];

const CreateCertificate = () => {
  const navigate = useNavigate();
  const [myEmployee, setMyEmployee] = useState(null);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState(false);
  const [data, setData] = useState({ employee_id: '', type: 'Certificat de travail', request_date: new Date().toISOString().split('T')[0], status: 'pending' });

  useEffect(() => {
    axiosInstance.get('/user/employee-profile')
      .then(r => { setMyEmployee(r.data.employee); setData(p => ({ ...p, employee_id: r.data.employee.id })); })
      .catch(e => { if (e.response?.status === 404) setError("Aucun profil employé trouvé. Contactez l'administrateur."); });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (!myEmployee) { setError('Aucun profil employé trouvé'); return; }
    try {
      await axiosInstance.post('/certificates', data);
      setSuccess(true);
      setTimeout(() => navigate('/employee/certificates'), 2000);
    } catch (err) { setError('Erreur: ' + (err.response?.data?.message || err.message)); }
  };

  return (
    <div className="emp-page emp-space-page">
      <button className="emp-back-link" onClick={() => navigate('/employee/certificates')}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="15,18 9,12 15,6"/></svg>
        Retour à mes certificats
      </button>

      <div className="emp-form-card">
        <div className="emp-form-card-head">
          <div className="emp-form-card-head-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="12" y1="13" x2="12" y2="17"/><line x1="10" y1="15" x2="14" y2="15"/></svg>
          </div>
          <div>
            <h3>Nouvelle demande de certificat</h3>
            <p>Votre demande sera traitée par l'administration</p>
          </div>
        </div>
        <div className="emp-form-card-body">
          {error   && <div className="emp-alert emp-alert-error"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>{error}</div>}
          {success && <div className="emp-alert emp-alert-success"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>Demande créée avec succès ! Redirection...</div>}

          <form onSubmit={handleSubmit} className="emp-form">
            <div className="emp-form-group">
              <label>Type de certificat *</label>
              <select value={data.type} onChange={e => setData({ ...data, type: e.target.value })} required>
                {CERT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="emp-form-group">
              <label>Date de demande *</label>
              <input type="date" value={data.request_date} onChange={e => setData({ ...data, request_date: e.target.value })} required />
            </div>

            <div className="emp-info-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span className="emp-info-box-text">Votre demande sera traitée par l'administration. Vous recevrez une notification une fois le certificat délivré.</span>
            </div>

            <div className="emp-modal-foot" style={{ padding: '12px 0 0', border: 'none' }}>
              <button type="button" className="emp-btn-cancel" onClick={() => navigate('/employee/certificates')}>Annuler</button>
              <button type="submit" className="emp-btn-ok" style={{ background: '#e8533a' }}>Soumettre la demande</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateCertificate;
