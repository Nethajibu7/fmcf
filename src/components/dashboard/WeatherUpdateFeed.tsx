import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { ModernWeatherCard } from './ModernWeatherCard';
import { useToast } from '@/hooks/use-toast';

interface WeatherUpdate {
  id: string;
  user_id: string;
  venture_name: string;
  caption: string;
  weather_status: 'sunny' | 'cloudy' | 'stormy' | 'rainy';
  goal_achievement_status?: string;
  created_at: string;
}

export const WeatherUpdateFeed: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [updates, setUpdates] = useState<WeatherUpdate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchWeatherUpdates = async () => {
      try {
        const { data, error } = await supabase
          .from('venture_weather_updates')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);

        if (error) {
          console.error('Error fetching weather updates:', error);
          return;
        }

        setUpdates((data || []) as WeatherUpdate[]);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherUpdates();

    // Set up real-time subscription
    const channel = supabase
      .channel('weather-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'venture_weather_updates'
        },
        (payload) => {
          const newUpdate = payload.new as WeatherUpdate;
          setUpdates(prev => [newUpdate, ...prev.slice(0, 9)]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const getWeatherIcon = (status: string) => {
    switch (status) {
      case 'sunny': return '☀️';
      case 'cloudy': return '☁️';
      case 'stormy': return '⛈️';
      case 'rainy': return '🌧️';
      default: return '☀️';
    }
  };

  const handleCelebrate = (updateId: string) => {
    toast({
      title: "🎉 Celebration sent!",
      description: "Your support has been shared with the founder.",
      variant: "default",
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-64 bg-gray-100 rounded-3xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (updates.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🌤️</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No weather updates yet</h3>
        <p className="text-gray-500">Be the first to share your venture's weather status!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {updates.map((update) => (
        <ModernWeatherCard
          key={update.id}
          userName={`Founder of ${update.venture_name}`}
          location={update.venture_name}
          timestamp={update.created_at}
          description={update.caption}
          temperature={72}
          humidity={65}
          windSpeed={12}
          weatherIcon={getWeatherIcon(update.weather_status)}
          weatherStatus={update.weather_status}
          goalAchievementStatus={update.goal_achievement_status}
          userId={update.user_id}
          onCelebrate={() => handleCelebrate(update.id)}
        />
      ))}
    </div>
  );
};