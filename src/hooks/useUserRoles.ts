import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export type UserRole = 'founder' | 'cofounder' | 'investor';

interface UserRolesResult {
  roles: UserRole[];
  currentRole: UserRole | null;
  loading: boolean;
  error: string | null;
  switchRole: (role: UserRole) => void;
  addRole: (role: UserRole, roleData: any) => Promise<{ error: any }>;
  hasRole: (role: UserRole) => boolean;
}

export const useUserRoles = (): UserRolesResult => {
  const { user, loading: authLoading } = useAuth();
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserRoles = async () => {
      if (authLoading) return;
      
      if (!user) {
        setRoles([]);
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
          setRoles([]);
        } else {
          const userRoles = data?.map((r: { role: string }) => r.role as UserRole) || [];
          setRoles(userRoles);
          
          // Set current role from localStorage or default to first role
          const savedRole = localStorage.getItem('currentRole') as UserRole;
          if (savedRole && userRoles.includes(savedRole)) {
            setCurrentRole(savedRole);
          } else if (userRoles.length > 0) {
            setCurrentRole(userRoles[0]);
            localStorage.setItem('currentRole', userRoles[0]);
          }
          
          setError(null);
        }
      } catch (err) {
        console.error('Unexpected error checking user roles:', err);
        setError('Unexpected error occurred');
        setRoles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUserRoles();
  }, [user, authLoading]);

  const switchRole = (role: UserRole) => {
    if (roles.includes(role)) {
      setCurrentRole(role);
      localStorage.setItem('currentRole', role);
    }
  };

  const addRole = async (role: UserRole, roleData: any) => {
    if (!user) {
      return { error: { message: 'User not authenticated' } };
    }

    try {
      let error;
      
      if (role === 'founder') {
        const { error: insertError } = await supabase
          .from('founders')
          .insert({
            user_id: user.id,
            ...roleData
          });
        error = insertError;
      } else if (role === 'cofounder') {
        const { error: insertError } = await supabase
          .from('cofounders')
          .insert({
            user_id: user.id,
            ...roleData
          });
        error = insertError;
      } else if (role === 'investor') {
        const { error: insertError } = await supabase
          .from('investors')
          .insert({
            user_id: user.id,
            ...roleData
          });
        error = insertError;
      }

      if (error) {
        console.error(`Error adding ${role} role:`, error);
        return { error };
      }

      // Refresh roles after adding
      const { data } = await supabase
        .rpc('get_user_roles_from_tables', { user_uuid: user.id });
      
      const updatedRoles = data?.map((r: { role: string }) => r.role as UserRole) || [];
      setRoles(updatedRoles);
      
      // Switch to the newly added role
      setCurrentRole(role);
      localStorage.setItem('currentRole', role);

      return { error: null };
    } catch (err) {
      console.error(`Unexpected error adding ${role} role:`, err);
      return { error: { message: 'Unexpected error occurred' } };
    }
  };

  const hasRole = (role: UserRole) => roles.includes(role);

  return { 
    roles, 
    currentRole, 
    loading, 
    error, 
    switchRole, 
    addRole, 
    hasRole 
  };
};