import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../config/axios';
import './Login.css';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', email: '', password: '', confirm_password: '',
    role: 'employee', phone: '', address: '', birth_date: '',
    department_id: '', position_id: '', cin: ''
  });
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axiosInstance.get('/departments').then(r => setDepartments(r.data)).catch(() => {});
    axiosInstance.get('/positions').then(r => setPositions(r.data)).catch(() => {});
  }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Reset position quand département change
      ...(name === 'department_id' ? { position_id: '' } : {})
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirm_password) { setError('Les mots de passe ne correspondent pas'); return; }
    if (formData.password.length < 8) { setError('Le mot de passe doit contenir au moins 8 caractères'); return; }
    setLoading(true);
    try {
      const dataToSend = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        password: formData.password,
        role: formData.role,
        phone: formData.phone,
        address: formData.address,
        birth_date: formData.birth_date,
        department_id: formData.department_id,
      };
      if (formData.role === 'manager') {
        // Manager utilise username au lieu d'email
        const cleanUsername = formData.email.trim().toLowerCase().replace(/\s+/g, '.');
        dataToSend.username = cleanUsername;
        dataToSend.email = cleanUsername + '@manager.local';
      } else {
        dataToSend.email = formData.email;
        dataToSend.position_id = formData.position_id;
        dataToSend.cin = formData.cin;
      }
      await axiosInstance.post('/register', dataToSend);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container auth-container-register">
        {/* Left - Form */}
        <div className="auth-form-side auth-form-side-wide">
          <div className="auth-form-inner">
            <div className="auth-logo" onClick={() => navigate('/')}>
              <span className="auth-logo-icon">⬡</span>
              <span className="auth-logo-text">HR System</span>
            </div>
            <h1 className="auth-title">Créer un compte</h1>
            <p className="auth-subtitle">Rejoignez HR System gratuitement</p>

            {success && (
              <div className="auth-success-overlay">
                <div className="auth-success-box">
                  <div className="auth-success-icon">✓</div>
                  <h3>Inscription réussie !</h3>
                  {formData.role === 'manager' ? (
                    <p>Votre compte manager a été créé.<br/>Votre identifiant de connexion : <strong>{formData.email.trim().toLowerCase().replace(/\s+/g, '.')}</strong><br/>Attendez la validation de l'administrateur.</p>
                  ) : (
                    <p>Votre compte a été créé avec succès.<br/>Veuillez attendre la validation de l'administrateur avant de vous connecter.</p>
                  )}
                  <button className="auth-btn-primary" onClick={() => navigate('/login')}>
                    Aller à la connexion
                  </button>
                </div>
              </div>
            )}

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-row">
                <div className="auth-field">
                  <label>Prénom *</label>
                  <div className="auth-input-wrap">
                    <input type="text" name="first_name" placeholder="Prénom" value={formData.first_name} onChange={handleChange} required />
                  </div>
                </div>
                <div className="auth-field">
                  <label>Nom *</label>
                  <div className="auth-input-wrap">
                    <input type="text" name="last_name" placeholder="Nom" value={formData.last_name} onChange={handleChange} required />
                  </div>
                </div>
              </div>
              <div className="auth-row">
                <div className="auth-field">
                  <label>{formData.role === 'manager' ? 'Identifiant *' : 'Email *'}</label>
                  <div className="auth-input-wrap">
                    <input
                      type={formData.role === 'manager' ? 'text' : 'email'}
                      name="email"
                      placeholder={formData.role === 'manager' ? 'Ex: ahmed.benali' : 'votre@email.com'}
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="auth-field">
                  <label>Téléphone *</label>
                  <div className="auth-input-wrap">
                    <input type="text" name="phone" placeholder="0X XX XX XX XX" value={formData.phone} onChange={handleChange} required />
                  </div>
                </div>
              </div>
              <div className="auth-row">
                <div className="auth-field">
                  <label>Mot de passe *</label>
                  <div className="auth-input-wrap">
                    <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
                  </div>
                </div>
                <div className="auth-field">
                  <label>Confirmer *</label>
                  <div className="auth-input-wrap">
                    <input type="password" name="confirm_password" placeholder="••••••••" value={formData.confirm_password} onChange={handleChange} required />
                  </div>
                </div>
              </div>
              <div className="auth-field">
                <label>Adresse *</label>
                <div className="auth-input-wrap">
                  <textarea name="address" placeholder="Votre adresse" rows="2" value={formData.address} onChange={handleChange} required />
                </div>
              </div>
              <div className="auth-row">
                <div className="auth-field">
                  <label>Date de naissance *</label>
                  <div className="auth-input-wrap">
                    <input type="date" name="birth_date" value={formData.birth_date} onChange={handleChange} required />
                  </div>
                </div>
                <div className="auth-field">
                  <label>Type de compte *</label>
                  <div className="auth-input-wrap">
                    <select name="role" value={formData.role} onChange={handleChange} required>
                      <option value="employee">Employé</option>
                      <option value="manager">Manager</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="auth-field">
                <label>Département *</label>
                <div className="auth-input-wrap">
                  <select name="department_id" value={formData.department_id} onChange={handleChange} required>
                    <option value="">Sélectionner un département</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>
              {formData.role === 'employee' && (
                <>
                  <div className="auth-field">
                    <label>Poste *</label>
                    <div className="auth-input-wrap">
                      <select name="position_id" value={formData.position_id} onChange={handleChange} required>
                        <option value="">Sélectionner un poste</option>
                        {positions
                          .filter(p => !formData.department_id || String(p.department_id) === String(formData.department_id))
                          .map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="auth-field">
                    <label>CIN *</label>
                    <div className="auth-input-wrap">
                      <input type="text" name="cin" placeholder="CIN" value={formData.cin} onChange={handleChange} required />
                    </div>
                  </div>
                </>
              )}
              <button type="submit" className="auth-btn-primary" disabled={loading}>
                {loading ? 'Inscription...' : 'S\'inscrire'}
              </button>
            </form>
            <p className="auth-switch">
              Déjà un compte ?{' '}
              <button onClick={() => navigate('/login')}>Se connecter</button>
            </p>
          </div>
        </div>

        {/* Right - Visual */}
        <div className="auth-visual-side auth-visual-side-register">
          <div className="auth-visual-info">
            <h2>Bienvenue sur HR System</h2>
            <p>La plateforme complète pour gérer vos ressources humaines</p>
            <div className="auth-features">
              <div className="auth-feature-item">
                <span className="af-icon coral-bg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                </span>
                <span>Gestion des employés</span>
              </div>
              <div className="auth-feature-item">
                <span className="af-icon green-bg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                </span>
                <span>Suivi des congés</span>
              </div>
              <div className="auth-feature-item">
                <span className="af-icon navy-bg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </span>
                <span>Documents & Certificats</span>
              </div>
              <div className="auth-feature-item">
                <span className="af-icon purple-bg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
                </span>
                <span>Tableaux de bord</span>
              </div>
            </div>
            <div className="auth-stat-row">
              <div className="auth-stat"><strong>1600+</strong><span>Entreprises</span></div>
              <div className="auth-stat"><strong>7+</strong><span>Ans d'expérience</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
