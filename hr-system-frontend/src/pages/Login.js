import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Veuillez remplir tous les champs'); return; }
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      setEmail('');
      setPassword('');
      const role     = result.user?.role     || 'employee';
      const approved = result.user?.approved;
      // Non approuvé → page d'attente
      if (!approved && role !== 'admin') {
        navigate('/employee/pending');
      } else if (role === 'admin') {
        navigate('/dashboard');
      } else if (role === 'manager') {
        navigate('/manager');
      } else {
        navigate('/employee');
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left - Form */}
        <div className="auth-form-side">
          <div className="auth-form-inner">
            <div className="auth-logo" onClick={() => navigate('/')}>
              <span className="auth-logo-icon">⬡</span>
              <span className="auth-logo-text">HR System</span>
            </div>
            <h1 className="auth-title">Connexion</h1>
            <p className="auth-subtitle">Accédez à votre espace de travail</p>

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form" autoComplete="off">
              <div className="auth-field">
                <label>Email</label>
                <div className="auth-input-wrap">
                  <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  <input type="text" placeholder="Email ou identifiant" value={email} onChange={e => setEmail(e.target.value)} disabled={loading} required autoComplete="new-password" />
                </div>
              </div>
              <div className="auth-field">
                <label>Mot de passe</label>
                <div className="auth-input-wrap">
                  <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} disabled={loading} required autoComplete="new-password" />
                </div>
              </div>
              <button type="submit" className="auth-btn-primary" disabled={loading}>
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>

            <p className="auth-switch">
              Pas de compte ?{' '}
              <button onClick={() => navigate('/register')}>S'inscrire</button>
            </p>
          </div>
        </div>

        {/* Right - Visual */}
        <div className="auth-visual-side">
          <div className="auth-visual-grid">
            <div className="av-card av-card-top">
              <div className="av-shape-teal"></div>
              <div className="av-shape-coral"></div>
              <div className="av-shape-navy"></div>
              <div className="av-label">
                <span>Employee</span>
                <strong>Engagement Hub</strong>
                <button className="av-arrow">→</button>
              </div>
              <div className="av-person">👩‍💼</div>
            </div>
            <div className="av-card av-card-right">
              <p className="av-easy">Easy</p>
              <p className="av-easy-sub">to manage</p>
            </div>
            <div className="av-card av-card-bottom">
              <div className="av-person-bottom">🧑‍💼</div>
              <div className="av-shapes-bottom">
                <div className="av-circle-teal"></div>
                <div className="av-circle-pink"></div>
              </div>
            </div>
            <div className="av-card av-card-stats">
              <p className="av-stat-num">1600+</p>
              <p className="av-stat-label">entreprises</p>
              <p className="av-stat-num2">Automatisé</p>
              <p className="av-stat-label">Workflows</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
