import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../config/axios';

const EmployeeProfileCheck = ({ children }) => {
  const { user } = useAuth();
  const [loading, setLoading]     = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    // Les managers n'ont pas de profil employee — pas besoin de vérifier
    if (user?.role === 'manager') { setHasProfile(true); setLoading(false); return; }
    checkEmployeeProfile();
  }, [user]);

  const checkEmployeeProfile = async () => {
    try {
      await axiosInstance.get('/user/employee-profile');
      setHasProfile(true);
    } catch {
      setHasProfile(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'60vh' }}>
        <div style={{ textAlign:'center', color:'#1a1a4e' }}>
          <div style={{ fontSize:40, marginBottom:12 }}>⏳</div>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  // Employé approuvé mais sans profil → page d'attente
  if (!hasProfile) return <Navigate to="/employee/pending" replace />;

  return children;
};

export default EmployeeProfileCheck;
