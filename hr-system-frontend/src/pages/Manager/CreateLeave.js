import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../config/axios';
import './manager-shared.css';

const CreateLeave = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({ type: '', start_date: '', end_date: '', days: '', reason: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const calcDays = (s, e) => {
    if (!s || !e) return '';
    return Math.ceil(Math.abs(new Date(e) - new Date(s)) / 86400000) + 1;
  };

  const handleDate = (field, val) => {
    const nd = { ...data, [field]: val };
    nd.days = calcDays(field === 'start_date' ? val : data.start_date, field === 'end_date' ? val : data.end_date);
    setData(nd);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (!data.start_date || !data.end_date) { setError('Veuillez remplir toutes les dates'); return; }
    try {
      await axiosInstance.post('/manager/my-leaves', { ...data, days: data.days || calcDays(data.start_date, data.end_date) });
      setSuccess(true);
      setTimeout(() => navigate('/manager/leaves'), 2000);
    } catch (err) { setError(err.response?.data?.message || 'Erreur lors de la creation'); }
  };

  return (
    <div className="manager-page">
      <div className="manager-page-header">
        <div>
          <button className="btn-mgr-secondary" onClick={() => navigate('/manager/leaves')}>
            ← Retour
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <div className="mgr-card">
          <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid #f0f0f0' }}>
            <div style={{ fontSize:17, fontWeight:700, color:'#1a1a4e' }}>Nouvelle demande de conge</div>
            <div style={{ fontSize:12.5, color:'#888' }}>Remplissez le formulaire ci-dessous</div>
          </div>
          <div style={{ padding: '20px 24px' }}>
            {error   && <div style={{ background:'#fff1f2', color:'#e8533a', padding:'10px 14px', borderRadius:8, marginBottom:16, fontSize:13 }}>{error}</div>}
            {success && <div style={{ background:'#f0fdf4', color:'#22c55e', padding:'10px 14px', borderRadius:8, marginBottom:16, fontSize:13 }}>Demande creee avec succes ! Redirection...</div>}

            <form onSubmit={handleSubmit} className="mgr-form">
              <div className="mgr-field">
                <label>Type de conge *</label>
                <input type="text" value={data.type} onChange={e => setData({ ...data, type: e.target.value })}
                  placeholder="Ex: Conge annuel, Maladie..." required />
              </div>
              <div className="mgr-form-row">
                <div className="mgr-field">
                  <label>Date de debut *</label>
                  <input type="date" value={data.start_date} onChange={e => handleDate('start_date', e.target.value)} required />
                </div>
                <div className="mgr-field">
                  <label>Date de fin *</label>
                  <input type="date" value={data.end_date} onChange={e => handleDate('end_date', e.target.value)} required />
                </div>
              </div>
              {data.days && (
                <div style={{ background:'#eff6ff', color:'#3b82f6', padding:'8px 14px', borderRadius:8, fontSize:13, fontWeight:600 }}>
                  {data.days} jour{data.days > 1 ? 's' : ''} calcule{data.days > 1 ? 's' : ''}
                </div>
              )}
              <div className="mgr-field">
                <label>Raison</label>
                <textarea rows={3} value={data.reason} onChange={e => setData({ ...data, reason: e.target.value })}
                  placeholder="Expliquez brievement la raison..." />
              </div>
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end', paddingTop:4 }}>
                <button type="button" className="btn-mgr-secondary" onClick={() => navigate('/manager/leaves')}>Annuler</button>
                <button type="submit" className="btn-mgr-primary">Soumettre la demande</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateLeave;
