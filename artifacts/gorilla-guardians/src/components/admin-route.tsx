import React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';

interface AdminRouteProps {
  children: React.ReactNode;
  allowedRoles?: Array<"super_admin" | "admin" | "staff" | "artisan">;
}

export function AdminRoute({ children, allowedRoles }: AdminRouteProps) {
  const { isLoggedIn, isAdmin, role } = useAuth();
  const [, setLocation] = useLocation();

  React.useEffect(() => {
    if (!isLoggedIn) {
      setLocation('/login');
    } else if (!isAdmin) {
      setLocation('/access-denied');
    } else if (allowedRoles && role && !allowedRoles.includes(role as "super_admin" | "admin" | "staff" | "artisan")) {
      setLocation('/access-denied');
    }
  }, [isLoggedIn, isAdmin, role, allowedRoles, setLocation]);

  if (!isLoggedIn || !isAdmin) {
    return null;
  }

  if (allowedRoles && role && !allowedRoles.includes(role as "super_admin" | "admin" | "staff" | "artisan")) {
    return null;
  }

  return <>{children}</>;
}
