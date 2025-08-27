import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { IceCreamCone, Handshake, Lightbulb, Trophy, RefreshCcw, Heart, Sparkles, ThumbsUp } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

interface ModernWeatherCardProps {
  id?: string; // Add ID for weather update
  userName: string;
  location: string;
  timestamp: string | number | null; // updated type for flexibility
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
  isActivated?: boolean; // New prop to indicate if card should show activation message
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
  isActivated = false,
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
      // detect seconds vs milliseconds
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

  // Fetch the creator's name and profile data from Supabase
  useEffect(() => {
    const fetchCreatorData = async () => {
      if (!userId) {
        setCreatorName('Founder');
        return;
      }

      try {
        // Get name from onboarding_data
        const { data: onboardingData } = await supabase
          .from('onboarding_data')
          .select('full_name')
          .eq('user_id', userId)
          .single();

        if (onboardingData?.full_name) {
          setCreatorName(onboardingData.full_name);
        }

        // Fetch profile data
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

        // Fetch connection count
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

  useEffect(() => {
  console.log("🔎 Goal status received in card:", goalAchievementStatus);
  console.log("🔎 Goal status type:", typeof goalAchievementStatus);
  console.log("🔎 Goal status length:", goalAchievementStatus?.length);
  if (goalAchievementStatus) {
    console.log("🔎 Includes 'yes':", goalAchievementStatus.toLowerCase().includes('yes'));
    console.log("🔎 Includes 'no':", goalAchievementStatus.toLowerCase().includes('no'));
    console.log("🔎 Includes 'pushed':", goalAchievementStatus.toLowerCase().includes('pushed'));
  }
}, [goalAchievementStatus]);
  
  // Fetch action counts for the weather update
  useEffect(() => {
    const fetchActionData = async () => {
      if (!id) return;

      try {
        // Get celebrate count
        const { data: celebrates, error: celebratesError } = await supabase
          .from('weather_update_likes')
          .select('id', { count: 'exact' })
          .eq('weather_update_id', id)
          .eq('action_type', 'celebrate');

        if (!celebratesError && celebrates) {
          setCelebrateCount(celebrates.length);
        }

        // Get advice count
        const { data: advice, error: adviceError } = await supabase
          .from('weather_update_likes')
          .select('id', { count: 'exact' })
          .eq('weather_update_id', id)
          .eq('action_type', 'advice');

        if (!adviceError && advice) {
          setAdviceCount(advice.length);
        }

        // Check if current user has liked this update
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

  // Format number to short form (1k, 10k, etc.)
  const formatCount = (count: number): string => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(count >= 10000 ? 0 : 1)}k`;
    }
    return count.toString();
  };

  // Handle action functionality (celebrate or advice)
  const handleAction = (actionType: 'celebrate' | 'advice') => {
    // Show animation
    if (actionType === 'celebrate') {
      setShowCelebrateAnimation(true);
      setTimeout(() => setShowCelebrateAnimation(false), 600);
    } else {
      setShowAdviceAnimation(true);
      setTimeout(() => setShowAdviceAnimation(false), 600);
    }

    // Update state - always increment
    if (actionType === 'celebrate') {
      setCelebrateCount(prev => prev + 1);
    } else {
      setAdviceCount(prev => prev + 1);
    }

    // Call original callback if provided
    if (actionType === 'celebrate' && onCelebrate) {
      onCelebrate();
    }
  };

  const getWeatherTheme = (status: 'sunny' | 'cloudy' | 'stormy' | 'rainy') => {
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
      case 'rainy':
        return {
          gradient: 'bg-[#28145D]',
          description: 'Refreshing and renewing energy'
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

  // Check if all conditions are met for activation
  const isFullyActivated = isActivated && 
    location && // venture selected 
    description && // caption added
    goalAchievementStatus?.toLowerCase().trim().includes('yes') && // goal achievement is "Yes"
    weatherStatus; // weather button clicked

  return (
    <Card className={`border-0 shadow-xl hover:shadow-2xl transition-all duration-300 rounded-3xl overflow-hidden ${weatherTheme.gradient} text-white`}>
      <CardContent className="p-8 relative">
        
        {/* Activation Message */}
        {isFullyActivated && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-40 rounded-3xl">
            <div className="text-center">
              <div className="text-6xl mb-4">✨</div>
              <h3 className="text-2xl font-bold text-white mb-2">ModernWeatherCard Activated!</h3>
              <p className="text-white/80 text-lg">All conditions met - venture selected, goal achieved, caption added, and weather status set!</p>
            </div>
          </div>
        )}
        {/* Celebrate Animation */}
        {showCelebrateAnimation && (
          <div className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center">
            <Heart 
              size={40} 
              className="text-red-400 fill-current animate-[scale-in_0.2s_ease-out,fade-out_0.4s_ease-out_0.2s]" 
            />
          </div>
        )}

        {/* Advice Animation */}
        {showAdviceAnimation && (
          <div className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center">
            <ThumbsUp 
              size={40} 
              className="text-blue-400 fill-current animate-[scale-in_0.2s_ease-out,fade-out_0.4s_ease-out_0.2s]" 
            />
          </div>
        )}

        {/* Weather Icon - Top Right */}
        <div className="absolute top-6 right-6">
          <div className="w-16 h-16 bg-opacity-20 rounded-full flex items-center items-baseline justify-center backdrop-blur-sm">
            <span className="text-3xl animate-pulse">{weatherIcon}</span>
          </div>
        </div>

        {/* User Profile Section */}
        <div className="mb-6 flex items-center space-x-3">
          {/* Profile Avatar */}
          <div className="w-12 h-12 rounded-full overflow-hidden bg-white/20 backdrop-blur-sm border-2 border-white/30">
            {userProfileData?.avatar_url ? (
              <img 
                src={userProfileData.avatar_url} 
                alt={`${creatorName}'s avatar`}
                className="w-full h-full object-cover"
              />
            ) : userId ? (
              <img 
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`} 
                alt={`${creatorName}'s avatar`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white text-xl font-bold">
                {creatorName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          {/* User Name and Timestamp */}
          <div className="flex items-center justify-between gap-5">
            <h3 className="text-2xl font-bold text-white opacity-90">
              {creatorName}
            </h3>
            <p className="text-sm text-white pt-[6px] opacity-75">
               {formatTimestamp(timestamp)}
            </p>
          </div>
        </div>

      {/* Weather Title with Goal Achievement */}
      <div className="mb-4">
        <h2 className="text-3xl font-bold text-white leading-tight mb-2">
          {location}
        </h2>
        {goalAchievementStatus && (
        <div className="flex items-center gap-2">
          {goalAchievementStatus.toLowerCase().trim().includes('yes') && (
               <span className="text-sm font-semibold text-white bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
                🏆 Goal Achieved
              </span>
             )}
              {goalAchievementStatus.toLowerCase().trim().includes('no') && (
                <span className="text-sm font-semibold text-white bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
                  🔄 In Progress
                </span>
              )}
             {goalAchievementStatus.toLowerCase().trim().includes('pushed') && (
              <span className="text-sm font-semibold text-white bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
                ⏳ Goal Pushed
              </span>
            )}
          </div>
        )}
      </div>

        {/* Weather Description */}
        <div className="mb-6">
          <p className="text-lg text-white opacity-90 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Action Buttons with Counters */}
        <div className="flex space-x-4 relative">
          <Button
            variant="outline"
            onClick={() => handleAction(weatherStatus === 'sunny' ? 'celebrate' : 'advice')}
            className="bg-transparent border-2 border-white border-opacity-40 text-white hover:bg-white hover:bg-opacity-20 hover:border-opacity-60 rounded-full px-6 py-2 font-medium transition-all duration-200 flex items-center gap-2"
          >
            {weatherStatus === 'sunny' ? (
              <>
                <Heart size={16} fill={userCelebrateStatus ? 'currentColor' : 'none'} />
                Celebrate
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  {formatCount(celebrateCount)}
                </span>
              </>
            ) : (
              <>
                <ThumbsUp size={16} fill={userAdviceStatus ? 'currentColor' : 'none'} />
                Advice
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  {formatCount(adviceCount)}
                </span>
              </>
            )}
          </Button>
          
          <Button
            variant="outline"
            onClick={handleConnect}
            className="bg-transparent border-2 border-white border-opacity-40 text-white hover:bg-white hover:bg-opacity-20 hover:border-opacity-60 rounded-full px-6 py-2 font-medium transition-all duration-200 flex items-center gap-2"
          >
            <Handshake size={16} />
            Connect
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
              {formatCount(connectionCount)}
            </span>
          </Button>
        </div>

        {/* Activated Status */}
        {goalAchievementStatus?.toLowerCase().trim().includes('yes') && (
          <div className="mt-4 pt-4 border-t border-white/20">
            <p className="text-white/90 text-sm font-medium">✨ activated</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
