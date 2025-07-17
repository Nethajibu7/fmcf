import React from 'react';
import { Navigate } from 'react-router-dom';
import { useRequiredRole, UserRole } from '@/hooks/useRoleAuth';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  requiredRole: UserRole;
  redirectTo?: string;
}

const RoleProtectedRoute: React.FC<RoleProtectedRouteProps> = ({ 
  children, 
  requiredRole,
  redirectTo = '/auth' 
}) => {
  const { loading, hasRequiredRole, unauthorized, noRole, error } = useRequiredRole(requiredRole);

  // Show loading while checking role
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-destructive mb-2">Access Error</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button 
            onClick={() => window.location.href = '/auth'}
            className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
          >
            Return to Sign In
          </button>
        </div>
      </div>
    );
  }

  // Redirect if user has no role (not registered for any role)
  if (noRole) {
    return <Navigate to="/role-selection" replace />;
  }

  // Redirect if user doesn't have the required role
  if (unauthorized) {
    return <Navigate to="/auth" replace />;
  }

  // Render protected content if user has required role
  return <>{children}</>;
};

export default RoleProtectedRoute;