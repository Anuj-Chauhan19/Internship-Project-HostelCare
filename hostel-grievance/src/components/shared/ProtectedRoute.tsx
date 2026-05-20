import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';

interface Props {
  children: React.ReactNode;
  role: Role;
}

export default function ProtectedRoute({ children, role }: Props) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== role) {
    return <Navigate to={user?.role === 'admin' ? '/admin/dashboard' : '/student/home'} replace />;
  }

  return <>{children}</>;
}
