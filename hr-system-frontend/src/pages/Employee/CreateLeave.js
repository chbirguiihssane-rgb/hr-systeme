import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../config/axios';
import './CreateLeave.css';


const CreateLeave = () => {
  const navigate = useNavigate();
  const [myEmployee, setMyEmployee] = useState(null);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState(false);
  const [data, setData] = useState({ employee_id: '', type: 'Congé annuel', start_date: '', end_date: '', days: '', reason: '', status: 'pending' });

  useEffect(() => {
    axiosInstance.get('/user/employee-profile')
      .then(r => { setMyEmployee(r.data.employee); setData(p => ({ ...p, employee_id: r.data.employee.id })); })
      .catch(e => { if (e.response?.status === 404) setError("Aucun profil employé trouvé. Contactez l'administrateur."); });
  }, []);

  const calcDays = (s, e) => {
    if (!s || !e) return '';
    const diff = Math.abs(new Date(e) - new Date(s));
    return Math.ceil(diff / 86400000) + 1;
  };

  const handleDate = (field, val) => {
    const nd = { ...data, [field]: val };
    nd.days = calcDays(field === 'start_date' ? val : data.start_date, field === 'end_date' ? val : data.end_date);
    setData(nd);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (!myEmployee) { setError('Aucun profil employé trouvé'); return; }
    if (!data.start_date || !data.end_date) { setError('Veuillez remplir toutes les dates'); return; }
    try {
      await axiosInstance.post('/leaves', data);
      setSuccess(true);
      setTimeout(() => navigate('/employee/leaves'), 2000);
    } catch (err) { setError('Erreur: ' + (err.response?.data?.message || err.message)); }
  };

  return (
    <div className="emp-page emp-space-page">
      <button className="emp-back-link" onClick={() => navigate('/employee/leaves')}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><polyline points="15,18 9,12 15,6"/></svg>
        Retour à mes congés
      </button>

      <div className="emp-form-card">
        <div className="emp-form-card-head">
          <div className="emp-form-card-head-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="12" y1="14" x2="12" y2="18"/><line x1="10" y1="16" x2="14" y2="16"/></svg>
          </div>
          <div>
            <h3>Nouvelle demande de congé</h3>
            <p>Remplissez le formulaire ci-dessous</p>
          </div>
        </div>
        <div className="emp-form-card-body">
          {error   && <div className="emp-alert emp-alert-error"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>{error}</div>}
          {success && <div className="emp-alert emp-alert-success"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>Demande créée avec succès ! Redirection...</div>}

          <form onSubmit={handleSubmit} className="emp-form">
            <div className="emp-form-group">
              <label>Type de congé *</label>
              <input type="text" value={data.type} onChange={e => setData({ ...data, type: e.target.value })} placeholder="Ex: Congé annuel, Maladie..." required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="emp-form-group">
                <label>Date de début *</label>
                <input type="date" value={data.start_date} onChange={e => handleDate('start_date', e.target.value)} required />
              </div>
              <div className="emp-form-group">
                <label>Date de fin *</label>
                <input type="date" value={data.end_date} onChange={e => handleDate('end_date', e.target.value)} required />
              </div>
            </div>
            {data.days && (
              <div style={{ marginBottom: 14 }}>
                <span className="emp-days-chip">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>
                  {data.days} jour{data.days > 1 ? 's' : ''} calculé{data.days > 1 ? 's' : ''}
                </span>
              </div>
            )}
            <div className="emp-form-group">
              <label>Raison</label>
              <textarea rows={3} value={data.reason} onChange={e => setData({ ...data, reason: e.target.value })} placeholder="Expliquez brièvement la raison..." />
            </div>
            <div className="emp-modal-foot" style={{ padding: '12px 0 0', border: 'none' }}>
              <button type="button" className="emp-btn-cancel" onClick={() => navigate('/employee/leaves')}>Annuler</button>
              <button type="submit" className="emp-btn-ok" style={{ background: '#e8533a' }}>Soumettre la demande</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateLeave;
