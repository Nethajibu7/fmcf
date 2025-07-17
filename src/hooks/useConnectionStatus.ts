import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export const useConnectionStatus = (targetUserId: string) => {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkConnectionStatus = async () => {
      if (!user || !targetUserId || user.id === targetUserId) {
        setIsConnected(user?.id === targetUserId);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('connections')
          .select('status')
          .or(`and(requester_id.eq.${user.id},recipient_id.eq.${targetUserId}),and(requester_id.eq.${targetUserId},recipient_id.eq.${user.id})`)
          .eq('status', 'accepted')
          .maybeSingle();

        if (error) {
          console.error('Error checking connection status:', error);
          setIsConnected(false);
        } else {
          setIsConnected(!!data);
        }
      } catch (error) {
        console.error('Error checking connection status:', error);
        setIsConnected(false);
      } finally {
        setLoading(false);
      }
    };

    checkConnectionStatus();
  }, [user, targetUserId]);

  return { isConnected, loading };
};