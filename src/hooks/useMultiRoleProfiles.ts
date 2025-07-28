import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export type UserRole = 'founder' | 'cofounder' | 'investor';

interface ProfileData {
  id: string;
  user_id: string;
  full_name: string;
  bio?: string;
  created_at: string;
  updated_at: string;
  [key: string]: any;
}

interface MultiRoleProfilesResult {
  profiles: Record<UserRole, ProfileData | null>;
  loading: boolean;
  error: string | null;
  createProfile: (role: UserRole, data: any) => Promise<{ error: any }>;
  hasProfile: (role: UserRole) => boolean;
  refreshProfiles: () => Promise<void>;
}

export const useMultiRoleProfiles = (): MultiRoleProfilesResult => {
  const { user, loading: authLoading } = useAuth();
  const [profiles, setProfiles] = useState<Record<UserRole, ProfileData | null>>({
    founder: null,
    cofounder: null,
    investor: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshProfiles = async () => {
    if (!user) {
      setProfiles({ founder: null, cofounder: null, investor: null });
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Fetch all profiles for the user
      const { data, error: profilesError } = await supabase
        .rpc('get_user_profiles', { user_uuid: user.id });

      if (profilesError) {
        console.error('Error fetching user profiles:', profilesError);
        setError('Failed to fetch user profiles');
        return;
      }

      // Transform the data into our profiles structure
      const newProfiles: Record<UserRole, ProfileData | null> = {
        founder: null,
        cofounder: null,
        investor: null
      };

      data?.forEach((item: { role: string; profile_data: ProfileData }) => {
        if (item.role === 'founder' || item.role === 'cofounder' || item.role === 'investor') {
          newProfiles[item.role as UserRole] = item.profile_data;
        }
      });

      setProfiles(newProfiles);
      setError(null);
    } catch (err) {
      console.error('Unexpected error fetching profiles:', err);
      setError('Unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      refreshProfiles();
    }
  }, [user, authLoading]);

  const createProfile = async (role: UserRole, data: any) => {
    if (!user) {
      return { error: { message: 'User not authenticated' } };
    }

    try {
      let insertError: any;
      
      if (role === 'founder') {
        const { error } = await supabase
          .from('founder_profiles')
          .insert({
            user_id: user.id,
            ...data
          });
        insertError = error;
      } else if (role === 'cofounder') {
        const { error } = await supabase
          .from('cofounder_profiles')
          .insert({
            user_id: user.id,
            ...data
          });
        insertError = error;
      } else if (role === 'investor') {
        const { error } = await supabase
          .from('investor_profiles')
          .insert({
            user_id: user.id,
            ...data
          });
        insertError = error;
      } else {
        return { error: { message: 'Invalid role' } };
      }

      if (insertError) {
        console.error(`Error creating ${role} profile:`, insertError);
        return { error: insertError };
      }

      // Refresh profiles after creating
      await refreshProfiles();
      return { error: null };
    } catch (err) {
      console.error(`Unexpected error creating ${role} profile:`, err);
      return { error: { message: 'Unexpected error occurred' } };
    }
  };

  const hasProfile = (role: UserRole) => profiles[role] !== null;

  return { 
    profiles, 
    loading, 
    error, 
    createProfile, 
    hasProfile,
    refreshProfiles
  };
};