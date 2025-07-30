
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface UseRealtimeUpdatesProps {
  onPitchdeckUpdate?: () => void;
  onConfessionUpdate?: () => void;
  onWeatherUpdate?: () => void;
  onConnectionUpdate?: () => void;
}

export const useRealtimeUpdates = ({
  onPitchdeckUpdate,
  onConfessionUpdate,
  onWeatherUpdate,
  onConnectionUpdate,
}: UseRealtimeUpdatesProps) => {
  const [isConnected, setIsConnected] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    let retryTimeout: NodeJS.Timeout;
    const maxRetries = 3;

    const setupChannel = () => {
      try {
        const channel = supabase
          .channel('dashboard-updates')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'pitchdeck_slides'
            },
            () => {
              console.log('Pitchdeck update received');
              onPitchdeckUpdate?.();
            }
          )
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'venture_confessions'
            },
            () => {
              console.log('Confession update received');
              onConfessionUpdate?.();
            }
          )
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'venture_weather_updates'
            },
            () => {
              console.log('Weather update received');
              onWeatherUpdate?.();
            }
          )
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'connections'
            },
            () => {
              console.log('Connection update received');
              onConnectionUpdate?.();
            }
          )
          .subscribe((status, err) => {
            if (status === 'SUBSCRIBED') {
              console.log('Realtime connection established');
              setIsConnected(true);
              setRetryCount(0);
            } else if (status === 'CHANNEL_ERROR') {
              console.error('Realtime connection error:', err);
              setIsConnected(false);
              
              if (retryCount < maxRetries) {
                const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
                console.log(`Retrying realtime connection in ${delay}ms (attempt ${retryCount + 1}/${maxRetries})`);
                
                retryTimeout = setTimeout(() => {
                  setRetryCount(prev => prev + 1);
                  supabase.removeChannel(channel);
                  setupChannel();
                }, delay);
              } else {
                console.warn('Max realtime reconnection attempts reached. Continuing without realtime updates.');
                toast({
                  title: "Connection Notice",
                  description: "Real-time updates are temporarily unavailable. Your app will continue to work normally.",
                  variant: "default",
                });
              }
            } else if (status === 'CLOSED') {
              console.log('Realtime connection closed');
              setIsConnected(false);
            }
          });

        return channel;
      } catch (error) {
        console.error('Failed to setup realtime channel:', error);
        setIsConnected(false);
        return null;
      }
    };

    const channel = setupChannel();

    return () => {
      if (retryTimeout) {
        clearTimeout(retryTimeout);
      }
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [onPitchdeckUpdate, onConfessionUpdate, onWeatherUpdate, onConnectionUpdate, retryCount, toast]);

  return { isConnected };
};
