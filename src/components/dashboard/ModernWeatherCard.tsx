
import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, Globe } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

interface ModernWeatherCardProps {
  userName: string;
  location: string;
  timestamp: string;
  description: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherIcon: string;
  weatherStatus?: 'sunny' | 'cloudy' | 'stormy';
  userId?: string;
  onCelebrate?: () => void;
  onConnect?: () => void;
}

export const ModernWeatherCard: React.FC<ModernWeatherCardProps> = ({
  userName,
  location,
  timestamp,
  description,
  temperature,
  humidity,
  windSpeed,
  weatherIcon,
  weatherStatus = 'sunny',
  userId,
  onCelebrate,
  onConnect,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [creatorName, setCreatorName] = useState<string>('Founder');

  // Fetch the creator's name from Supabase
  useEffect(() => {
    const fetchCreatorName = async () => {
      if (!userId) {
        setCreatorName('Founder');
        return;
      }

      try {
        // First try to get name from onboarding_data table
        const { data: onboardingData, error: onboardingError } = await supabase
          .from('onboarding_data')
          .select('full_name')
          .eq('user_id', userId)
          .single();

        if (onboardingData?.full_name) {
          setCreatorName(onboardingData.full_name);
          return;
        }

        // Fallback to profiles table
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', userId)
          .single();

        if (profileData?.full_name) {
          setCreatorName(profileData.full_name);
        } else {
          setCreatorName('Founder');
        }
      } catch (error) {
        console.error('Error fetching creator name:', error);
        setCreatorName('Founder');
      }
    };

    fetchCreatorName();
  }, [userId]);

  const formatTimestamp = (timeString: string) => {
    const date = new Date(timeString);
    return formatDistanceToNow(date, { addSuffix: true });
  };

  const getWeatherTheme = (status: 'sunny' | 'cloudy' | 'stormy') => {
    switch (status) {
      case 'sunny':
        return {
          gradient: 'bg-gradient-to-br from-blue-500 via-purple-500 to-purple-600',
          description: 'Bright and optimistic vibes'
        };
      case 'cloudy':
        return {
          gradient: 'bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800',
          description: 'Thoughtful and contemplative mood'
        };
      case 'stormy':
        return {
          gradient: 'bg-gradient-to-br from-slate-800 via-slate-900 to-black',
          description: 'Intense and focused energy'
        };
      default:
        return {
          gradient: 'bg-gradient-to-br from-blue-500 via-purple-500 to-purple-600',
          description: 'Bright and optimistic vibes'
        };
    }
  };

  const handleConnect = async () => {
    if (!user || !userId || user.id === userId) {
      if (onConnect) onConnect();
      return;
    }

    try {
      const { error } = await supabase
        .from('connections')
        .insert({
          requester_id: user.id,
          recipient_id: userId,
          status: 'pending',
        });

      if (error) {
        console.error('Error sending connection request:', error);
        toast({
          title: 'Error',
          description: 'Failed to send connection request. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Connection Request Sent! 🤝',
        description: `Your connection request has been sent to ${creatorName}.`,
        variant: 'default',
      });
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const weatherTheme = getWeatherTheme(weatherStatus);

  return (
    <Card className={`border-0 shadow-xl hover:shadow-2xl transition-all duration-300 rounded-3xl overflow-hidden ${weatherTheme.gradient} text-white`}>
      <CardContent className="p-8 relative">
        {/* Weather Icon - Top Right */}
        <div className="absolute top-6 right-6">
          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <span className="text-3xl animate-pulse">{weatherIcon}</span>
          </div>
        </div>

        {/* User Name */}
        <div className="mb-6">
          <h3 className="text-2xl font-bold text-white opacity-90">
            {creatorName}
          </h3>
        </div>

        {/* Weather Title */}
        <div className="mb-4">
          <h2 className="text-3xl font-bold text-white leading-tight">
            {location}
          </h2>
        </div>

        {/* Timestamp */}
        <div className="mb-6">
          <p className="text-sm text-white opacity-75">
            {formatTimestamp(timestamp)}
          </p>
        </div>

        {/* Weather Description */}
        <div className="mb-8">
          <p className="text-lg text-white opacity-90 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <Button
            variant="outline"
            onClick={onCelebrate}
            className="bg-transparent border-2 border-white border-opacity-40 text-white hover:bg-white hover:bg-opacity-20 hover:border-opacity-60 rounded-full px-6 py-2 font-medium transition-all duration-200"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Celebrate
          </Button>
          <Button
            variant="outline"
            onClick={handleConnect}
            className="bg-transparent border-2 border-white border-opacity-40 text-white hover:bg-white hover:bg-opacity-20 hover:border-opacity-60 rounded-full px-6 py-2 font-medium transition-all duration-200"
          >
            <Globe className="h-4 w-4 mr-2" />
            Connect
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
