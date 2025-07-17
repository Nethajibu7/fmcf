import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Search, Bell, MessageSquare, Users, Heart, MessageCircle, Lightbulb, Plus, Compass } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { useRealtimeUpdates } from '@/hooks/useRealtimeUpdates';
import { MobileVentureCarousel } from './MobileVentureCarousel';
import { MobileBottomNavigation } from './MobileBottomNavigation';

interface UserProfile {
  full_name: string;
  email: string;
  avatar_url?: string;
}

interface PitchdeckSlide {
  id: string;
  venture_name: string;
  logo_url?: string;
  category: string;
  description?: string;
  market_share: string;
  stage: string;
  ask: string;
  background_color: string;
  created_at: string;
  user_id: string;
}

interface Confession {
  id: string;
  message: string;
  created_at: string;
  user_id: string;
}

interface Comment {
  id: string;
  message: string;
  user_id: string;
  confession_id: string;
  created_at: string;
}

interface Like {
  id: string;
  user_id: string;
  confession_id: string;
}

interface UserNames {
  [userId: string]: string;
}

export const MobileFounderDashboard: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [pitchdeckSlides, setPitchdeckSlides] = useState<PitchdeckSlide[]>([]);
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [userNames, setUserNames] = useState<UserNames>({});
  const [comments, setComments] = useState<{ [key: string]: Comment[] }>({});
  const [likes, setLikes] = useState<{ [key: string]: Like[] }>({});
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const fetchUserProfile = async () => {
    if (!user) return;

    try {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('full_name, email, avatar_url')
        .eq('id', user.id)
        .single();

      if (profileData) {
        setUserProfile(profileData);
      } else {
        const { data: onboardingData } = await supabase
          .from('onboarding_data')
          .select('full_name, email')
          .eq('user_id', user.id)
          .single();

        if (onboardingData) {
          setUserProfile({
            full_name: onboardingData.full_name,
            email: onboardingData.email,
            avatar_url: user.user_metadata?.avatar_url
          });
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const fetchPitchdeckSlides = async () => {
    try {
      const { data, error } = await supabase
        .from('pitchdeck_slides')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6);

      if (!error && data) {
        setPitchdeckSlides(data);
      }
    } catch (error) {
      console.error('Error fetching slides:', error);
    }
  };

  const fetchConfessions = async () => {
    try {
      const { data, error } = await supabase
        .from('venture_confessions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (!error && data) {
        setConfessions(data);
        
        const userIds = data.map(confession => confession.user_id);
        const confessionIds = data.map(confession => confession.id);
        
        await fetchUserNames(userIds);
        await fetchLikes(confessionIds);
        await fetchComments(confessionIds);
      }
    } catch (error) {
      console.error('Error fetching confessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserNames = async (userIds: string[]) => {
    try {
      const uniqueUserIds = [...new Set(userIds)];
      const names: UserNames = {};

      const { data: onboardingData } = await supabase
        .from('onboarding_data')
        .select('user_id, full_name')
        .in('user_id', uniqueUserIds);

      if (onboardingData) {
        onboardingData.forEach(item => {
          if (item.full_name) {
            names[item.user_id] = item.full_name;
          }
        });
      }

      const missingUserIds = uniqueUserIds.filter(id => !names[id]);
      if (missingUserIds.length > 0) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', missingUserIds);

        if (profileData) {
          profileData.forEach(profile => {
            if (profile.full_name) {
              names[profile.id] = profile.full_name;
            }
          });
        }
      }

      uniqueUserIds.forEach(userId => {
        if (!names[userId]) {
          names[userId] = 'Anonymous Founder';
        }
      });

      setUserNames(names);
    } catch (error) {
      console.error('Error fetching user names:', error);
    }
  };

  const fetchLikes = async (confessionIds: string[]) => {
    try {
      const { data, error } = await supabase
        .from('confession_likes')
        .select('*')
        .in('confession_id', confessionIds);

      if (!error && data) {
        const likesMap: { [key: string]: Like[] } = {};
        data.forEach((like) => {
          if (!likesMap[like.confession_id]) {
            likesMap[like.confession_id] = [];
          }
          likesMap[like.confession_id].push(like);
        });
        setLikes(likesMap);
      }
    } catch (error) {
      console.error('Error fetching likes:', error);
    }
  };

  const fetchComments = async (confessionIds: string[]) => {
    try {
      const { data, error } = await supabase
        .from('confession_comments')
        .select('*')
        .in('confession_id', confessionIds)
        .order('created_at', { ascending: true });

      if (!error && data) {
        const commentsMap: { [key: string]: Comment[] } = {};
        data.forEach((comment) => {
          if (!commentsMap[comment.confession_id]) {
            commentsMap[comment.confession_id] = [];
          }
          commentsMap[comment.confession_id].push(comment);
        });
        setComments(commentsMap);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const fetchUnreadNotifications = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('id', { count: 'exact' })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (!error) {
        setUnreadNotifications(data?.length || 0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleLike = async (confessionId: string) => {
    if (!user) return;

    const existingLike = likes[confessionId]?.find(like => like.user_id === user.id);
    
    if (existingLike) {
      // Unlike
      const { error } = await supabase
        .from('confession_likes')
        .delete()
        .eq('id', existingLike.id);

      if (!error) {
        setLikes(prev => ({
          ...prev,
          [confessionId]: prev[confessionId]?.filter(like => like.id !== existingLike.id) || []
        }));
      }
    } else {
      // Like
      const { data, error } = await supabase
        .from('confession_likes')
        .insert({
          user_id: user.id,
          confession_id: confessionId
        })
        .select()
        .single();

      if (!error && data) {
        setLikes(prev => ({
          ...prev,
          [confessionId]: [...(prev[confessionId] || []), data]
        }));

        toast({
          title: 'Liked! ❤️',
          description: 'Your support has been shared!',
        });
      }
    }
  };

  useRealtimeUpdates({
    onPitchdeckUpdate: fetchPitchdeckSlides,
    onConfessionUpdate: fetchConfessions,
    onWeatherUpdate: () => {},
    onConnectionUpdate: () => {
      fetchPitchdeckSlides();
      fetchConfessions();
    }
  });

  useEffect(() => {
    fetchUserProfile();
    fetchPitchdeckSlides();
    fetchConfessions();
    fetchUnreadNotifications();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const firstName = userProfile?.full_name?.split(' ')[0] || 'Founder';

  return (
    <div className="min-h-screen bg-gray-50 pb-20 max-w-sm mx-auto sm:max-w-md">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left - User Avatar */}
          <Avatar className="h-10 w-10">
            <AvatarImage src={userProfile?.avatar_url || user?.user_metadata?.avatar_url} />
            <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
              {firstName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          {/* Center - Logo/Connection Icon */}
          <div className="flex items-center space-x-4">
            <Compass className="h-6 w-6 text-primary" />
            <div className="relative">
              <Bell className="h-6 w-6 text-gray-600" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-4 py-3 bg-white border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search venture/connections"
            className="pl-10 pr-4 py-2 w-full border-gray-200 focus:border-primary focus:ring-primary rounded-lg bg-gray-50"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4">
        {/* Venture Cards Section */}
        {pitchdeckSlides.length > 0 && (
          <div className="py-4">
            <MobileVentureCarousel slides={pitchdeckSlides} />
          </div>
        )}

        {/* User Post Section */}
        {confessions.length > 0 && (
          <div className="space-y-4">
            {confessions.slice(0, 1).map((confession) => {
              const confessionLikes = likes[confession.id] || [];
              const confessionComments = comments[confession.id] || [];
              const isLiked = confessionLikes.some(like => like.user_id === user?.id);
              const author = userNames[confession.user_id] || 'Anonymous Founder';
              
              return (
                <Card key={confession.id} className="bg-white rounded-2xl shadow-sm border-0">
                  <CardContent className="p-4">
                    {/* Post Header */}
                    <div className="flex items-center space-x-3 mb-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-gray-200 text-gray-600 text-sm">
                          {author.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">{author}</h3>
                        <p className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(confession.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>

                    {/* Post Content */}
                    <p className="text-gray-800 text-sm leading-relaxed mb-4">
                      {confession.message}
                    </p>

                    {/* Post Stats */}
                    <div className="flex items-center space-x-4 mb-3 text-xs text-gray-500">
                      <span>{confessionLikes.length} Hugs</span>
                      <span>{confessionComments.length} Comments</span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-around py-2 border-t border-gray-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLike(confession.id)}
                        className={`flex items-center space-x-2 rounded-full px-4 py-2 ${
                          isLiked ? 'text-red-500' : 'text-gray-600'
                        } hover:bg-red-50 hover:text-red-500`}
                      >
                        <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                        <span className="text-xs font-medium">❤️</span>
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-2 text-gray-600 hover:bg-blue-50 hover:text-blue-500 rounded-full px-4 py-2"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span className="text-xs font-medium">💬</span>
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-2 text-gray-600 hover:bg-green-50 hover:text-green-500 rounded-full px-4 py-2"
                      >
                        <Lightbulb className="h-4 w-4" />
                        <span className="text-xs font-medium">💡</span>
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-2 text-gray-600 hover:bg-purple-50 hover:text-purple-500 rounded-full px-4 py-2"
                      >
                        <Users className="h-4 w-4" />
                        <span className="text-xs font-medium">🔗</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Additional Posts */}
        <div className="py-4">
          <div className="bg-white rounded-xl p-4 text-center">
            <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">More posts from your network</p>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <MobileBottomNavigation />
    </div>
  );
};