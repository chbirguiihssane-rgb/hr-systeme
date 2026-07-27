import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  // Non approuvé → page d'attente
  if (user.role !== 'admin' && !user.approved) {
    return <Navigate to="/employee/pending" replace />;
  }

  // Rôle non autorisé → rediriger vers son espace
  if (!allowedRoles.includes(user.role)) {
    if (user.role === 'manager') return <Navigate to="/manager" replace />;
    return <Navigate to="/employee" replace />;
  }

  return children;
};

export default RoleRoute;
