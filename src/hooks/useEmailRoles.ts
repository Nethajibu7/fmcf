import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type UserRole = 'founder' | 'cofounder' | 'investor';

interface EmailRolesResult {
  availableRoles: UserRole[];
  loading: boolean;
  error: string | null;
  checkRolesForEmail: (email: string) => Promise<void>;
}

export const useEmailRoles = (): EmailRolesResult => {
  const [availableRoles, setAvailableRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkRolesForEmail = async (email: string) => {
    if (!email || !email.includes('@')) {
      setAvailableRoles([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: rolesError } = await supabase
        .rpc('get_roles_for_email', { email_address: email });

      if (rolesError) {
        console.error('Error fetching roles for email:', rolesError);
        setError('Failed to check available roles');
        setAvailableRoles([]);
      } else {
        const roles = data?.map((r: { role: string }) => r.role as UserRole) || [];
        setAvailableRoles(roles);
      }
    } catch (err) {
      console.error('Unexpected error checking email roles:', err);
      setError('Unexpected error occurred');
      setAvailableRoles([]);
    } finally {
      setLoading(false);
    }
  };

  return { availableRoles, loading, error, checkRolesForEmail };
};