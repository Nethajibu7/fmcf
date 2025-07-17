import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useConnectionStatus = (userId: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const checkConnectionStatus = async () => {
      if (!user || !userId || user.id === userId) {
        setIsConnected(true); // Own ventures are always "connected"
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('connections')
          .select('status')
          .or(`and(requester_id.eq.${user.id},recipient_id.eq.${userId}),and(requester_id.eq.${userId},recipient_id.eq.${user.id})`)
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
  }, [user, userId]);

  return { isConnected, loading };
};