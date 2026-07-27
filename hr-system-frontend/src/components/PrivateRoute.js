import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  // Utilisateur non approuvé (non admin) → page d'attente
  if (user && user.role !== 'admin' && !user.approved) {
    return <Navigate to="/employee/pending" replace />;
  }

  return children;
};

export default PrivateRoute;
