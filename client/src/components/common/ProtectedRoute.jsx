import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Spinner from './Spinner';

export const ProtectedRoute = ({ children, requiredRole, skipRoleCheck = false }) => {
  const { isAuthenticated, hasRole, role, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <Spinner fullPage />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (skipRoleCheck) return children;

  if (!hasRole) {
    return <Navigate to="/role-select" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === 'farmer' ? '/farmer' : '/labor'} replace />;
  }

  return children;
};

export const PublicOnlyRoute = ({ children }) => {
  const { isAuthenticated, hasRole, role, initializing } = useAuth();

  if (initializing) return <Spinner fullPage />;

  if (isAuthenticated) {
    if (!hasRole) return <Navigate to="/role-select" replace />;
    return <Navigate to={role === 'farmer' ? '/farmer' : '/labor'} replace />;
  }

  return children;
};
