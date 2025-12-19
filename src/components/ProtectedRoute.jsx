// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ requiredRole, children }) => {
  const { user, isAuthenticated, hasRole } = useAuth();
  
  console.log('=== PROTECTED ROUTE ===');
  console.log('Path:', window.location.pathname);
  console.log('User authenticated:', isAuthenticated);
  console.log('Required role:', requiredRole);
  console.log('User has role:', requiredRole ? hasRole(requiredRole) : 'N/A');
  console.log('User roles:', user?.roles);

  // Si non authentifié, rediriger vers login
  if (!isAuthenticated) {
    console.log('❌ Not authenticated, redirecting to /login');
    return <Navigate to="/login" replace />;
  }

  // Si un rôle spécifique est requis et que l'utilisateur ne l'a pas
  if (requiredRole && !hasRole(requiredRole)) {
    console.log(`❌ Missing role ${requiredRole}, redirecting to /`);
    return <Navigate to="/" replace />;
  }

  console.log('✅ Access granted');
  return children ? children : <Outlet />;
};

export default ProtectedRoute;