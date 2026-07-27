import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../config/axios';

const PendingApproval = () => {
  const { logout, user, login } = useAuth();
  const navigate = useNavigate();

  // Polling toutes les 10s pour détecter l'approbation
  useEffect(() => {
    const check = async () => {
      try {
        const r = await axiosInstance.get('/user');
        if (r.data.approved) {
          // Mettre à jour le user en localStorage
          const stored = JSON.parse(localStorage.getItem('user') || '{}');
          const updated = { ...stored, approved: true };
          localStorage.setItem('user', JSON.stringify(updated));
          // Rediriger selon le rôle
          if (r.data.role === 'manager') navigate('/manager');
          else navigate('/employee');
        }
      } catch { /* token invalide ou expiré */ }
    };
    const t = setInterval(check, 10000);
    return () => clearInterval(t);
  }, [navigate]);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={{
      display:'flex', justifyContent:'center', alignItems:'center',
      minHeight:'100vh', background:'#f5f6fa', padding:'2rem'
    }}>
      <div style={{
        background:'#fff', borderRadius:18, padding:'3rem 2.5rem',
        maxWidth:520, width:'100%', textAlign:'center',
        boxShadow:'0 4px 24px rgba(26,26,78,0.10)'
      }}>
        {/* Spinner animé */}
        <div style={{ position:'relative', width:80, height:80, margin:'0 auto 24px' }}>
          <svg viewBox="0 0 80 80" width="80" height="80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="#f0f0f0" strokeWidth="6"/>
            <circle cx="40" cy="40" r="34" fill="none" stroke="#e8533a" strokeWidth="6"
              strokeLinecap="round" strokeDasharray="60 154"
              style={{ transformOrigin:'center', animation:'spin 1.2s linear infinite' }}/>
          </svg>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:28 }}>⏳</div>
        </div>

        <h2 style={{ color:'#1a1a4e', fontSize:22, fontWeight:800, marginBottom:10 }}>
          Compte en attente d'approbation
        </h2>
        <p style={{ color:'#888', marginBottom:24, fontSize:14, lineHeight:1.6 }}>
          Votre demande d'inscription a bien été reçue.<br/>
          L'administrateur va examiner votre dossier et vous donner accès.
        </p>

        <div style={{
          background:'#f8f9fc', border:'1px solid #f0f0f0',
          borderRadius:12, padding:'1rem 1.25rem', marginBottom:28, textAlign:'left'
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
            <span style={{ fontSize:16 }}>👤</span>
            <strong style={{ color:'#1a1a4e', fontSize:13 }}>{user?.name}</strong>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
            <span style={{ fontSize:16 }}>📧</span>
            <span style={{ color:'#888', fontSize:13 }}>{user?.email}</span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:16 }}>{user?.role === 'manager' ? '🏢' : '👷'}</span>
            <span style={{
              background: user?.role === 'manager' ? '#eff6ff' : '#f0fdfa',
              color: user?.role === 'manager' ? '#3b82f6' : '#14b8a6',
              padding:'2px 10px', borderRadius:20, fontSize:12, fontWeight:600
            }}>
              {user?.role === 'manager' ? 'Manager' : 'Employé'}
            </span>
          </div>
        </div>

        <div style={{
          background:'#fff7ed', border:'1px solid #fed7aa',
          borderRadius:10, padding:'0.875rem 1rem', marginBottom:24,
          display:'flex', alignItems:'flex-start', gap:10, textAlign:'left'
        }}>
          <span style={{ fontSize:18, flexShrink:0 }}>💡</span>
          <p style={{ margin:0, color:'#92400e', fontSize:13, lineHeight:1.5 }}>
            Cette page se rafraîchit automatiquement. Vous serez redirigé dès que votre compte sera approuvé.
          </p>
        </div>

        <button onClick={handleLogout} style={{
          background:'#f5f6fa', color:'#1a1a4e', border:'1.5px solid #e0e0e0',
          borderRadius:8, padding:'0.75rem 2rem', fontSize:14,
          cursor:'pointer', fontWeight:600, transition:'all 0.2s'
        }}
          onMouseOver={e => e.target.style.borderColor='#1a1a4e'}
          onMouseOut={e => e.target.style.borderColor='#e0e0e0'}
        >
          Se déconnecter
        </button>
      </div>
    </div>
  );
};

export default PendingApproval;
