import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Handshake, Heart, ThumbsUp } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

interface ModernWeatherCardProps {
  id?: string;
  userName: string;
  location: string;
  timestamp: string | number | null;
  description: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherIcon: string;
  weatherStatus?: 'sunny' | 'cloudy' | 'stormy' | 'rainy';
  goalAchievementStatus?: string;
  userId?: string;
  onCelebrate?: () => void;
  onConnect?: () => void;
}

export const ModernWeatherCard: React.FC<ModernWeatherCardProps> = ({
  id,
  userName,
  location,
  timestamp,
  description,
  temperature,
  humidity,
  windSpeed,
  weatherIcon,
  weatherStatus = 'sunny',
  goalAchievementStatus,
  userId,
  onCelebrate,
  onConnect,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [creatorName, setCreatorName] = useState<string>('Founder');
  const [userProfileData, setUserProfileData] = useState<any>(null);
  const [connectionCount, setConnectionCount] = useState<number>(0);
  const [celebrateCount, setCelebrateCount] = useState<number>(0);
  const [adviceCount, setAdviceCount] = useState<number>(0);
  const [userCelebrateStatus, setUserCelebrateStatus] = useState<boolean>(false);
  const [userAdviceStatus, setUserAdviceStatus] = useState<boolean>(false);
  const [showCelebrateAnimation, setShowCelebrateAnimation] = useState<boolean>(false);
  const [showAdviceAnimation, setShowAdviceAnimation] = useState<boolean>(false);

  // --- Safe date parser ---
  const parseToDate = (value: string | number | null | undefined): Date | null => {
    if (value == null) return null;
    let d: Date;
    if (typeof value === 'number') {
      d = value < 1e12 ? new Date(value * 1000) : new Date(value);
    } else {
      d = new Date(value);
    }
    return isNaN(d.getTime()) ? null : d;
  };

  // --- Safe formatter ---
  const formatTimestamp = (value: string | number | null | undefined) => {
    const date = parseToDate(value);
    if (!date) return 'just now';
    return formatDistanceToNow(date, { addSuffix: true });
  };

  // --- Normalize goal status ---
  const normalizedStatus = goalAchievementStatus?.toString().trim().toLowerCase();

  // Fetch creator data
  useEffect(() => {
    const fetchCreatorData = async () => {
      if (!userId) {
        setCreatorName('Founder');
        return;
      }
      try {
        const { data: onboardingData } = await supabase
          .from('onboarding_data')
          .select('full_name')
          .eq('user_id', userId)
          .single();
        if (onboardingData?.full_name) {
          setCreatorName(onboardingData.full_name);
        }
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name, avatar_url')
          .eq('id', userId)
          .single();
        if (profileData) {
          setUserProfileData(profileData);
          if (!onboardingData?.full_name && profileData.full_name) {
            setCreatorName(profileData.full_name);
          }
        }
        const { data: connections, error: connectionsError } = await supabase
          .from('connections')
          .select('id', { count: 'exact' })
          .or(`requester_id.eq.${userId},recipient_id.eq.${userId}`)
          .eq('status', 'accepted');
        if (!connectionsError && connections) {
          setConnectionCount(connections.length);
        }
      } catch (error) {
        console.error('Error fetching creator data:', error);
        setCreatorName('Founder');
      }
    };
    fetchCreatorData();
  }, [userId]);

  // Fetch action counts
  useEffect(() => {
    const fetchActionData = async () => {
      if (!id) return;
      try {
        const { data: celebrates } = await supabase
          .from('weather_update_likes')
          .select('id')
          .eq('weather_update_id', id)
          .eq('action_type', 'celebrate');
        if (celebrates) setCelebrateCount(celebrates.length);

        const { data: advice } = await supabase
          .from('weather_update_likes')
          .select('id')
          .eq('weather_update_id', id)
          .eq('action_type', 'advice');
        if (advice) setAdviceCount(advice.length);

        if (user) {
          const { data: userCelebrate } = await supabase
            .from('weather_update_likes')
            .select('id')
            .eq('weather_update_id', id)
            .eq('user_id', user.id)
            .eq('action_type', 'celebrate')
            .single();
          const { data: userAdvice } = await supabase
            .from('weather_update_likes')
            .select('id')
            .eq('weather_update_id', id)
            .eq('user_id', user.id)
            .eq('action_type', 'advice')
            .single();
          setUserCelebrateStatus(!!userCelebrate);
          setUserAdviceStatus(!!userAdvice);
        }
      } catch (error) {
        console.error('Error fetching action data:', error);
      }
    };
    fetchActionData();
  }, [id, user]);

  // Count formatter
  const formatCount = (count: number): string => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(count >= 10000 ? 0 : 1)}k`;
    return count.toString();
  };

  // Action handler
  const handleAction = (actionType: 'celebrate' | 'advice') => {
    if (actionType === 'celebrate') {
      setShowCelebrateAnimation(true);
      setTimeout(() => setShowCelebrateAnimation(false), 600);
      setCelebrateCount(prev => prev + 1);
      if (onCelebrate) onCelebrate();
    } else {
      setShowAdviceAnimation(true);
      setTimeout(() => setShowAdviceAnimation(false), 600);
      setAdviceCount(prev => prev + 1);
    }
  };

  const getWeatherTheme = (status: 'sunny' | 'cloudy' | 'stormy' | 'rainy') => {
    switch (status) {
      case 'sunny':
        return { gradient: 'bg-gradient-to-br from-blue-500 via-purple-500 to-purple-600' };
      case 'cloudy':
        return { gradient: 'bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800' };
      case 'stormy':
        return { gradient: 'bg-gradient-to-br from-slate-800 via-slate-900 to-black' };
      case 'rainy':
        return { gradient: 'bg-[#28145D]' };
      default:
        return { gradient: 'bg-gradient-to-br from-blue-500 via-purple-500 to-purple-600' };
    }
  };

  const handleConnect = async () => {
    if (!user || !userId || user.id === userId) {
      if (onConnect) onConnect();
      return;
    }
    try {
      const { error } = await supabase.from('connections').insert({
        requester_id: user.id,
        recipient_id: userId,
        status: 'pending',
      });
      if (error) {
        toast({ title: 'Error', description: 'Failed to send connection request', variant: 'destructive' });
        return;
      }
      toast({ title: 'Connection Request Sent! 🤝', description: `Sent to ${creatorName}`, variant: 'default' });
    } catch (error) {
      console.error('Error:', error);
      toast({ title: 'Error', description: 'Unexpected error occurred.', variant: 'destructive' });
    }
  };

  const weatherTheme = getWeatherTheme(weatherStatus);

  return (
    <Card className={`border-0 shadow-xl hover:shadow-2xl transition-all duration-300 rounded-3xl overflow-hidden ${weatherTheme.gradient} text-white`}>
      <CardContent className="p-8 relative">

        {/* Celebrate Animation */}
        {showCelebrateAnimation && (
          <div className="absolute inset-0 flex items-center justify-center z-50">
            <Heart size={40} className="text-red-400 fill-current animate-ping" />
          </div>
        )}

        {/* Advice Animation */}
        {showAdviceAnimation && (
          <div className="absolute inset-0 flex items-center justify-center z-50">
            <ThumbsUp size={40} className="text-blue-400 fill-current animate-ping" />
          </div>
        )}

        {/* Weather Icon */}
        <div className="absolute top-6 right-6">
          <span className="text-3xl animate-pulse">{weatherIcon}</span>
        </div>

        {/* User Section */}
        <div className="mb-6 flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-white/20 border-2 border-white/30">
            {userProfileData?.avatar_url ? (
              <img src={userProfileData.avatar_url} alt={`${creatorName}'s avatar`} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xl font-bold">
                {creatorName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex items-center justify-between gap-5">
            <h3 className="text-2xl font-bold">{creatorName}</h3>
            <p className="text-sm opacity-75">{formatTimestamp(timestamp)}</p>
          </div>
        </div>

        {/* Title & Goal Badge */}
        <div className="mb-4">
          <h2 className="text-3xl font-bold mb-2">{location}</h2>
          {normalizedStatus && (
            <div className="flex items-center gap-2">
              {normalizedStatus === 'yes' && (
                <span className="text-sm font-semibold bg-white/20 px-3 py-1 rounded-full">🏆 Goal Achieved</span>
              )}
              {normalizedStatus === 'no' && (
                <span className="text-sm font-semibold bg-white/20 px-3 py-1 rounded-full">🔄 In Progress</span>
              )}
              {normalizedStatus === 'pushed' && (
                <span className="text-sm font-semibold bg-white/20 px-3 py-1 rounded-full">⏳ Goal Pushed</span>
              )}
            </div>
          )}
        </div>

        {/* Description */}
        <div className="mb-6">
          <p className="text-lg opacity-90">{description}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <Button
            variant="outline"
            onClick={() => handleAction(weatherStatus === 'sunny' ? 'celebrate' : 'advice')}
            className="border-2 border-white text-white rounded-full px-6 py-2 flex items-center gap-2"
          >
            {weatherStatus === 'sunny' ? (
              <>
                <Heart size={16} fill={userCelebrateStatus ? 'currentColor' : 'none'} />
                Celebrate
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{formatCount(celebrateCount)}</span>
              </>
            ) : (
              <>
                <ThumbsUp size={16} fill={userAdviceStatus ? 'currentColor' : 'none'} />
                Advice
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{formatCount(adviceCount)}</span>
              </>
            )}
          </Button>

          <Button
            variant="outline"
            onClick={handleConnect}
            className="border-2 border-white text-white rounded-full px-6 py-2 flex items-center gap-2"
          >
            <Handshake size={16} />
            Connect
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{formatCount(connectionCount)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
