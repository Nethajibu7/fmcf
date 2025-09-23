
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useMultiRoleAuth, UserRole } from '@/hooks/useMultiRoleAuth';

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
  const { userRoles, currentRole, loading, error } = useMultiRoleAuth();

  // Show loading while checking roles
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

  // Check if user has the required role
  const hasRequiredRole = userRoles.includes(requiredRole);
  
  // Redirect if user has no roles (not registered for any role)
  if (userRoles.length === 0) {
    return <Navigate to="/role-selection" replace />;
  }

  // If user doesn't have the required role, redirect based on available roles
  if (!hasRequiredRole) {
    // If user has other roles, redirect to appropriate dashboard
    if (userRoles.length > 0) {
      const firstRole = userRoles[0];
      const dashboardMap = {
        'founder': '/founder/dashboard',
        'cofounder': '/cofounder/dashboard', 
        'investor': '/investor/dashboard'
      };
      return <Navigate to={dashboardMap[firstRole] || '/dashboard'} replace />;
    }
    // Only redirect to onboarding if user has no roles at all
    return <Navigate to="/onboarding" replace />;
  }

  // If current role doesn't match required role but user has it, switch to it
  if (currentRole !== requiredRole && hasRequiredRole) {
    localStorage.setItem('currentRole', requiredRole);
    // Return loading state while role switches - no page reload needed
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Switching to {requiredRole} role...</p>
        </div>
      </div>
    );
  }

  // Render protected content if user has required role and it's current
  return <>{children}</>;
};

export default RoleProtectedRoute;
