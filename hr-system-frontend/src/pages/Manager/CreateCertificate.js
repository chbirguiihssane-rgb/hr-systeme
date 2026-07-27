import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../config/axios';
import './manager-shared.css';

const CreateCertificate = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({
    type: 'Certificat de travail',
    request_date: new Date().toISOString().split('T')[0],
    purpose: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      await axiosInstance.post('/manager/my-certificates', data);
      setSuccess(true);
      setTimeout(() => navigate('/manager/certificates'), 2000);
    } catch (err) { setError(err.response?.data?.message || 'Erreur lors de la creation'); }
  };

  return (
    <div className="manager-page">
      <div className="manager-page-header">
        <div>
          <button className="btn-mgr-secondary" onClick={() => navigate('/manager/certificates')}>
            ← Retour
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <div className="mgr-card">
          <div style={{ padding:'20px 24px 16px', borderBottom:'1px solid #f0f0f0' }}>
            <div style={{ fontSize:17, fontWeight:700, color:'#1a1a4e' }}>Nouvelle demande de certificat</div>
            <div style={{ fontSize:12.5, color:'#888' }}>Remplissez le formulaire ci-dessous</div>
          </div>
          <div style={{ padding:'20px 24px' }}>
            {error   && <div style={{ background:'#fff1f2', color:'#e8533a', padding:'10px 14px', borderRadius:8, marginBottom:16, fontSize:13 }}>{error}</div>}
            {success && <div style={{ background:'#f0fdf4', color:'#22c55e', padding:'10px 14px', borderRadius:8, marginBottom:16, fontSize:13 }}>Demande creee avec succes ! Redirection...</div>}

            <form onSubmit={handleSubmit} className="mgr-form">
              <div className="mgr-field">
                <label>Type de certificat *</label>
                <select value={data.type} onChange={e => setData({ ...data, type: e.target.value })} required>
                  <option value="Certificat de travail">Certificat de travail</option>
                  <option value="Attestation de salaire">Attestation de salaire</option>
                  <option value="Certificat de stage">Certificat de stage</option>
                  <option value="Attestation d'emploi">Attestation d'emploi</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
              <div className="mgr-field">
                <label>Objectif / Utilisation *</label>
                <textarea rows={4} value={data.purpose} onChange={e => setData({ ...data, purpose: e.target.value })}
                  placeholder="Expliquez l'objectif de ce certificat..." required />
              </div>
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end', paddingTop:4 }}>
                <button type="button" className="btn-mgr-secondary" onClick={() => navigate('/manager/certificates')}>Annuler</button>
                <button type="submit" className="btn-mgr-primary">Soumettre la demande</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCertificate;
