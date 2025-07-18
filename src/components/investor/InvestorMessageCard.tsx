import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Heart, MessageCircle, Lightbulb, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface InvestorConfession {
  id: string;
  message: string;
  created_at: string;
  user_id: string;
}

interface InvestorMessageCardProps {
  refreshTrigger?: number;
}

export const InvestorMessageCard: React.FC<InvestorMessageCardProps> = ({
  refreshTrigger = 0
}) => {
  const [confessions, setConfessions] = useState<InvestorConfession[]>([]);
  const [likedConfessions, setLikedConfessions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConfessions = async () => {
    try {
      const { data, error } = await supabase
        .from('investor_confessions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching investor confessions:', error);
        return;
      }

      setConfessions(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfessions();
  }, [refreshTrigger]);

  const handleLike = (confessionId: string) => {
    setLikedConfessions(prev => 
      prev.includes(confessionId) 
        ? prev.filter(id => id !== confessionId)
        : [...prev, confessionId]
    );
  };

  const getAuthorName = (userId: string) => {
    // Generate consistent names based on user ID
    const names = ['Alex Chen', 'Sarah Mitchell', 'David Rodriguez', 'Emily Wang', 'Michael Johnson'];
    const index = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % names.length;
    return names[index];
  };

  const getRandomLikes = (confessionId: string) => {
    // Generate consistent like count based on confession ID
    const hash = confessionId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return (hash % 50) + 15; // Between 15-64 likes
  };

  const getRandomComments = (confessionId: string) => {
    // Generate consistent comment count based on confession ID
    const hash = confessionId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return (hash % 20) + 5; // Between 5-24 comments
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="flex items-start space-x-4 mb-4">
                  <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/6"></div>
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (confessions.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-8 text-center">
          <div className="text-gray-500 mb-2">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No confessions yet</h3>
            <p className="text-sm">Be the first to share your investment insights with the community!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {confessions.map((confession) => {
        const isLiked = likedConfessions.includes(confession.id);
        const authorName = getAuthorName(confession.user_id);
        const likes = getRandomLikes(confession.id) + (isLiked ? 1 : 0);
        const comments = getRandomComments(confession.id);
        
        return (
          <Card key={confession.id} className="border-0 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <CardContent className="p-6">
              {/* Post Header */}
              <div className="flex items-start space-x-4 mb-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-blue-100 text-blue-600 text-sm font-medium">
                    {authorName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{authorName}</h3>
                      <p className="text-sm text-gray-500">
                        {formatDistanceToNow(new Date(confession.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Post Content */}
              <div className="mb-4">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {confession.message}
                </p>
              </div>

              {/* Post Stats */}
              <div className="flex items-center space-x-4 mb-4 text-sm text-gray-500">
                <span>{likes} Likes</span>
                <span>{comments} Comments</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-around py-3 border-t border-gray-100">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleLike(confession.id)}
                  className={`flex items-center space-x-2 rounded-lg px-4 py-2 ${
                    isLiked ? 'text-red-500 bg-red-50' : 'text-gray-600 hover:bg-red-50 hover:text-red-500'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                  <span className="text-sm font-medium">Like</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-gray-600 hover:bg-blue-50 hover:text-blue-500 rounded-lg px-4 py-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Comment</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-gray-600 hover:bg-green-50 hover:text-green-500 rounded-lg px-4 py-2"
                >
                  <Lightbulb className="h-4 w-4" />
                  <span className="text-sm font-medium">Insight</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-gray-600 hover:bg-purple-50 hover:text-purple-500 rounded-lg px-4 py-2"
                >
                  <Users className="h-4 w-4" />
                  <span className="text-sm font-medium">Connect</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};