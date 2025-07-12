import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageCircle, Heart, Reply, Lightbulb, Send, Smile } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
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

export const MessageCard: React.FC<MessageCardProps> = ({ refreshTrigger }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<{ [key: string]: boolean }>({});
  const [userNames, setUserNames] = useState<UserNames>({});
  const [showComments, setShowComments] = useState<{ [key: string]: boolean }>({});
  const [comments, setComments] = useState<{ [key: string]: Comment[] }>({});
  const [newComment, setNewComment] = useState<{ [key: string]: string }>({});
  const [likes, setLikes] = useState<{ [key: string]: Like[] }>({});
  const [likeAnimation, setLikeAnimation] = useState<{ [key: string]: boolean }>({});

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

  const fetchLikes = async (confessionIds: string[]) => {
    try {
      const { data, error } = await supabase
        .from('confession_likes')
        .select('*')
        .in('confession_id', confessionIds);

      if (error) {
        console.error('Error fetching likes:', error);
        return;
      }

      const likesMap: { [key: string]: Like[] } = {};
      data?.forEach((like) => {
        if (!likesMap[like.confession_id]) {
          likesMap[like.confession_id] = [];
        }
        likesMap[like.confession_id].push(like);
      });

      setLikes(likesMap);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchComments = async (confessionIds: string[]) => {
    try {
      const { data, error } = await supabase
        .from('confession_comments')
        .select('*')
        .in('confession_id', confessionIds)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching comments:', error);
        return;
      }

      const commentsMap: { [key: string]: Comment[] } = {};
      data?.forEach((comment) => {
        if (!commentsMap[comment.confession_id]) {
          commentsMap[comment.confession_id] = [];
        }
        commentsMap[comment.confession_id].push(comment);
      });

      setComments(commentsMap);
    } catch (error) {
      console.error('Error:', error);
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

      if (data && data.length > 0) {
        const userIds = data.map(confession => confession.user_id);
        const confessionIds = data.map(confession => confession.id);
        
        await fetchUserNames(userIds);
        await fetchLikes(confessionIds);
        await fetchComments(confessionIds);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (confessionId: string, authorId: string) => {
    if (!user) return;

    const existingLike = likes[confessionId]?.find(like => like.user_id === user.id);
    
    if (existingLike) {
      // Unlike
      const { error } = await supabase
        .from('confession_likes')
        .delete()
        .eq('id', existingLike.id);

      if (error) {
        console.error('Error removing like:', error);
        return;
      }

      setLikes(prev => ({
        ...prev,
        [confessionId]: prev[confessionId]?.filter(like => like.id !== existingLike.id) || []
      }));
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

      if (error) {
        console.error('Error adding like:', error);
        return;
      }

      if (data) {
        setLikes(prev => ({
          ...prev,
          [confessionId]: [...(prev[confessionId] || []), data]
        }));

        // Trigger heart animation
        setLikeAnimation(prev => ({ ...prev, [confessionId]: true }));
        setTimeout(() => {
          setLikeAnimation(prev => ({ ...prev, [confessionId]: false }));
        }, 1000);

        // Send notification to author if it's not the current user
        if (authorId !== user.id) {
          await supabase
            .from('notifications')
            .insert({
              user_id: authorId,
              type: 'like',
              title: 'New Like 💕',
              message: `${userNames[user.id] || 'Someone'} liked your post`,
              related_user_id: user.id
            });

          toast({
            title: 'Like sent! 💕',
            description: 'The author has been notified',
          });
        }
      }
    }
  };

  const handleComment = async (confessionId: string) => {
    if (!user || !newComment[confessionId]?.trim()) return;

    const { data, error } = await supabase
      .from('confession_comments')
      .insert({
        user_id: user.id,
        confession_id: confessionId,
        message: newComment[confessionId].trim()
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding comment:', error);
      return;
    }

    if (data) {
      setComments(prev => ({
        ...prev,
        [confessionId]: [...(prev[confessionId] || []), data]
      }));

      setNewComment(prev => ({ ...prev, [confessionId]: '' }));

      toast({
        title: 'Comment posted! 💬',
        description: 'Your comment has been added',
      });
    }
  };

  const handleConnect = async (userId: string) => {
    if (!user || user.id === userId) return;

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
        description: `Your connection request has been sent to ${userNames[userId]}.`,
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

  useEffect(() => {
    fetchConfessions();
  }, [refreshTrigger]);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleComments = (id: string) => {
    setShowComments((prev) => ({ ...prev, [id]: !prev[id] }));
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
      {confessions.map((confession) => {
        const confessionLikes = likes[confession.id] || [];
        const confessionComments = comments[confession.id] || [];
        const isLiked = confessionLikes.some(like => like.user_id === user?.id);
        
        return (
          <Card key={confession.id} className="border-0 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            {likeAnimation[confession.id] && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <Heart className="h-20 w-20 text-red-500 animate-ping" fill="currentColor" />
              </div>
            )}
            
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
                      {userNames[confession.user_id] || 'Anonymous Founder'}
                    </h3>
                    <span className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(confession.created_at), { addSuffix: true })}
                    </span>
                  </div>

                  <p className="text-gray-800 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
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

                  {/* Like Count Display */}
                  {confessionLikes.length > 0 && (
                    <div className="flex items-center space-x-1 mb-3 text-sm text-gray-600">
                      <Heart className="h-4 w-4 text-red-500" fill="currentColor" />
                      <span>{confessionLikes.length} {confessionLikes.length === 1 ? 'like' : 'likes'}</span>
                    </div>
                  )}

                  {/* Button Row */}
                  <div className="flex items-center flex-wrap gap-2 mb-4">
                    <button 
                      onClick={() => handleLike(confession.id, confession.user_id)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                        isLiked 
                          ? 'bg-red-50 text-red-600 border border-red-200' 
                          : 'bg-pink-50 text-pink-600 hover:bg-pink-100'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                      <span>Send Hug</span>
                    </button>

                    <button 
                      onClick={() => toggleComments(confession.id)}
                      className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <Reply className="h-4 w-4" />
                      <span>Comment ({confessionComments.length})</span>
                    </button>

                    <button 
                      onClick={() => handleConnect(confession.user_id)}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Connect</span>
                    </button>

                    <button className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                      <Lightbulb className="h-4 w-4" />
                      <span>Revive This Idea</span>
                    </button>
                  </div>

                  {/* Comments Section */}
                  {showComments[confession.id] && (
                    <div className="border-t pt-4 space-y-3">
                      {/* Comment Input */}
                      <div className="flex space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-600 text-white text-xs">
                            {(userNames[user?.id || ''] || 'YU').substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 flex space-x-2">
                          <Textarea
                            placeholder="Write a comment... Use #tags for topics 🚀"
                            value={newComment[confession.id] || ''}
                            onChange={(e) => setNewComment(prev => ({ ...prev, [confession.id]: e.target.value }))}
                            className="min-h-[60px] resize-none border-gray-200 focus:border-blue-300 rounded-lg"
                          />
                          <div className="flex flex-col space-y-2">
                            <Button
                              size="sm"
                              onClick={() => handleComment(confession.id)}
                              disabled={!newComment[confession.id]?.trim()}
                              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" className="text-gray-500 hover:text-gray-700">
                              <Smile className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Comments List */}
                      {confessionComments.map((comment) => (
                        <div key={comment.id} className="flex space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-600 text-white text-xs">
                              {(userNames[comment.user_id] || 'AF').substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="bg-gray-50 rounded-lg p-3">
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="font-medium text-sm text-gray-900">
                                  {userNames[comment.user_id] || 'Anonymous'}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                                </span>
                              </div>
                              <p className="text-sm text-gray-800">{comment.message}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
