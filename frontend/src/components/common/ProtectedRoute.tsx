import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { UserRole } from '../../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  allowedRoles 
}) => {
  const { user, isAuthenticated, role } = useAuth();
  const { addToast } = useData();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      addToast({
        type: 'info',
        title: 'Sign In Required',
        message: 'Please log in or register to access this protected area.',
      });
    }
  }, [isAuthenticated, addToast]);

  if (!isAuthenticated) {
    // Redirect to auth page, preserving return path
    return <Navigate to={`/auth?tab=login&redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // If specific roles are required and current user role is not allowed
  if (allowedRoles && !allowedRoles.includes(role)) {
    // Redirect to their own role dashboard
    const defaultDashboard = role === 'driver' ? '/driver-dashboard' : role === 'admin' ? '/admin-dashboard' : '/customer-dashboard';
    return <Navigate to={defaultDashboard} replace />;
  }

  return <>{children}</>;
};
