
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export type UserRole = 'founder' | 'cofounder' | 'investor';

interface MultiRoleAuthResult {
  userRoles: UserRole[];
  currentRole: UserRole | null;
  loading: boolean;
  error: string | null;
  switchRole: (role: UserRole) => void;
}

export const useMultiRoleAuth = (): MultiRoleAuthResult => {
  const { user, loading: authLoading } = useAuth();
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserRoles = async () => {
      if (authLoading) return;
      
      if (!user) {
        setUserRoles([]);
        setCurrentRole(null);
        setLoading(false);
        return;
      }

      try {
        // Get all user roles from role-specific tables
        const { data, error: rolesError } = await supabase
          .rpc('get_user_roles_from_tables', { user_uuid: user.id });

        if (rolesError) {
          console.error('Error fetching user roles:', rolesError);
          setError('Failed to determine user roles');
          setUserRoles([]);
        } else {
          const roles = data?.map((r: { role: string }) => r.role as UserRole) || [];
          setUserRoles(roles);
          
          // Set current role from localStorage or default to first role
          const savedRole = localStorage.getItem('currentRole') as UserRole;
          if (savedRole && roles.includes(savedRole)) {
            setCurrentRole(savedRole);
          } else if (roles.length > 0) {
            setCurrentRole(roles[0]);
            localStorage.setItem('currentRole', roles[0]);
          }
          
          setError(null);
        }
      } catch (err) {
        console.error('Unexpected error checking user roles:', err);
        setError('Unexpected error occurred');
        setUserRoles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUserRoles();
  }, [user, authLoading]);

  const switchRole = (role: UserRole) => {
    if (userRoles.includes(role)) {
      setCurrentRole(role);
      localStorage.setItem('currentRole', role);
    }
  };

  return { userRoles, currentRole, loading, error, switchRole };
};
