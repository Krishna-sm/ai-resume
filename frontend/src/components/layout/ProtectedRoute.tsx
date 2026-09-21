import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import { Role } from '@/types';
import { Skeleton } from '@/components/ui/Skeleton';

export interface ProtectedRouteProps {
  allowedRole?: Role;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRole }) => {
  const { user, token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-4">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole && user.role !== 'admin') {
    // If candidate trying to access recruiter route, redirect to candidate dashboard
    return (
      <Navigate to={user.role === 'recruiter' ? '/recruiter/dashboard' : '/dashboard'} replace />
    );
  }

  return <Outlet />;
};
