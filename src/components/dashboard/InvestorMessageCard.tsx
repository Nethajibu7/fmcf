import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, MessageCircle, Lightbulb, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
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

export const InvestorMessageCard: React.FC<InvestorMessageCardProps> = ({ refreshTrigger = 0 }) => {
  const { user } = useAuth();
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

      console.log('Fetched investor confessions:', data?.length || 0);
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

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading investor confessions...</p>
      </div>
    );
  }

  if (confessions.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6 text-center">
          <div className="py-8">
            <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Investment Confessions Yet</h3>
            <p className="text-gray-600">Be the first to share your investment insights and experiences!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {confessions.map((confession) => {
        const isLiked = likedConfessions.includes(confession.id);
        const authorName = 'Anonymous Investor';
        const authorInitials = authorName.split(' ').map(n => n[0]).join('').toUpperCase();
        
        return (
          <Card key={confession.id} className="border-0 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <CardContent className="p-6">
              {/* Post Header */}
              <div className="flex items-start space-x-4 mb-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-blue-100 text-blue-600 text-sm font-medium">
                    {authorInitials}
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
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Investor
                    </span>
                  </div>
                </div>
              </div>

              {/* Post Content */}
              <div className="mb-4">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {confession.message}
                </p>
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
                  <span className="text-sm font-medium">Appreciate</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-gray-600 hover:bg-blue-50 hover:text-blue-500 rounded-lg px-4 py-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Discuss</span>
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
                  <span className="text-sm font-medium">Network</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};