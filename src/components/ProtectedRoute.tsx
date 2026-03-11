import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedTypes?: number[];
}

const ProtectedRoute = ({ children, allowedTypes }: ProtectedRouteProps) => {
  const { accessToken, user } = useAuthStore();
  const location = useLocation();

  if (!accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedTypes && user && !allowedTypes.includes(user.type)) {
    return <Navigate to={user.type === 3 ? "/portal" : "/"} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;