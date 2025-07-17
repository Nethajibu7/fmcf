import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export type UserRole = 'founder' | 'cofounder' | 'investor' | null;

interface RoleAuthResult {
  userRole: UserRole;
  loading: boolean;
  error: string | null;
}

export const useRoleAuth = (): RoleAuthResult => {
  const { user, loading: authLoading } = useAuth();
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkUserRole = async () => {
      if (authLoading) return;
      
      if (!user) {
        setUserRole(null);
        setLoading(false);
        return;
      }

      try {
        // Use the database function to get user role
        const { data, error: roleError } = await supabase
          .rpc('get_user_role', { user_uuid: user.id });

        if (roleError) {
          console.error('Error fetching user role:', roleError);
          setError('Failed to determine user role');
          setUserRole(null);
        } else {
          setUserRole(data as UserRole);
          setError(null);
        }
      } catch (err) {
        console.error('Unexpected error checking user role:', err);
        setError('Unexpected error occurred');
        setUserRole(null);
      } finally {
        setLoading(false);
      }
    };

    checkUserRole();
  }, [user, authLoading]);

  return { userRole, loading, error };
};

export const useRequiredRole = (requiredRole: UserRole) => {
  const { userRole, loading, error } = useRoleAuth();
  
  const hasRequiredRole = userRole === requiredRole;
  const unauthorized = !loading && !hasRequiredRole && userRole !== null;
  const noRole = !loading && userRole === null;

  return {
    userRole,
    loading,
    error,
    hasRequiredRole,
    unauthorized,
    noRole
  };
};