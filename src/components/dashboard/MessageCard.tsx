
import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MessageCircle, Heart, Reply, Lightbulb } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';

interface Confession {
  id: string;
  message: string;
  created_at: string;
  user_id: string;
}

interface MessageCardProps {
  refreshTrigger?: number;
}

interface UserNames {
  [userId: string]: string;
}

export const MessageCard: React.FC<MessageCardProps> = ({ refreshTrigger }) => {
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<{ [key: string]: boolean }>({});
  const [userNames, setUserNames] = useState<UserNames>({});

  const fetchUserNames = async (userIds: string[]) => {
    try {
      const uniqueUserIds = [...new Set(userIds)];
      const names: UserNames = {};

      // Fetch names from onboarding_data table first
      const { data: onboardingData, error: onboardingError } = await supabase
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

      // For users not found in onboarding data, try profiles table
      const missingUserIds = uniqueUserIds.filter(id => !names[id]);
      if (missingUserIds.length > 0) {
        const { data: profileData, error: profileError } = await supabase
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

      // Set fallback names for users without names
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

  const fetchConfessions = async () => {
    try {
      const { data, error } = await supabase
        .from('venture_confessions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching confessions:', error);
        return;
      }

      console.log('Fetched confessions (including connected users):', data?.length || 0);
      setConfessions(data || []);

      // Fetch user names for all confession authors
      if (data && data.length > 0) {
        const userIds = data.map(confession => confession.user_id);
        await fetchUserNames(userIds);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfessions();
  }, [refreshTrigger]);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (loading) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (confessions.length === 0) {
    return (
      <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No confessions yet</h3>
            <p className="text-gray-500">Be the first to share your venture journey!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {confessions.map((confession) => (
        <Card key={confession.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold">
                  {(userNames[confession.user_id] || 'AF').substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="font-semibold text-gray-900">
                    👤 {userNames[confession.user_id] || 'Anonymous Founder'}
                  </h3>
                  <span className="text-sm text-gray-500">
                    {formatDistanceToNow(new Date(confession.created_at), { addSuffix: true })}
                  </span>
                </div>

                <p className="text-gray-800 text-sm leading-relaxed mb-2 whitespace-pre-wrap">
                  {expanded[confession.id]
                    ? confession.message
                    : confession.message.length > 300
                    ? `${confession.message.slice(0, 300)}...`
                    : confession.message}
                </p>

                {confession.message.length > 300 && (
                  <div className="flex justify-center mb-4">
                    <button
                      onClick={() => toggleExpand(confession.id)}
                      className="text-blue-600 text-sm font-medium hover:underline"
                    >
                      {expanded[confession.id] ? 'View Less' : 'View More'}
                    </button>
                  </div>
                )}

                {/* Button Row */}
                <div className="flex items-center flex-wrap gap-2">
                  <button className="flex items-center space-x-2 px-4 py-2 bg-pink-50 text-pink-600 rounded-lg hover:bg-pink-100 transition-colors">
                    <Heart className="h-4 w-4" />
                    <span>Send Hug</span>
                  </button>

                  <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                    <Reply className="h-4 w-4" />
                    <span>Comment</span>
                  </button>

                  <button className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                    <MessageCircle className="h-4 w-4" />
                    <span>Connect</span>
                  </button>

                  <button className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                    <Lightbulb className="h-4 w-4" />
                    <span>Revive This Idea</span>
                  </button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
