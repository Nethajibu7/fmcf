
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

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
  useEffect(() => {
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
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [onPitchdeckUpdate, onConfessionUpdate, onWeatherUpdate, onConnectionUpdate]);
};
