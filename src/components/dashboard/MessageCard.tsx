import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Handshake, Heart, MessageCircle, Lightbulb, MoreHorizontal, Edit2, Trash2, Flag, Save, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { HugDisplay } from './HugDisplay';
import { CommentInput } from './CommentInput';
import { CommentsList } from './CommentsList';
import { ReportModal } from '@/components/modals/ReportModal';
import { VentureCreationModal } from './VentureCreationModal';
import { ThreadedCommentsModal } from './ThreadedCommentsModal';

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

interface UserProfiles {
  [userId: string]: {
    name: string;
    avatar_url?: string;
  };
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
  const [userProfiles, setUserProfiles] = useState<UserProfiles>({});
  const [showComments, setShowComments] = useState<{ [key: string]: boolean }>({});
  const [comments, setComments] = useState<{ [key: string]: Comment[] }>({});
  const [newComment, setNewComment] = useState<{ [key: string]: string }>({});
  const [likes, setLikes] = useState<{ [key: string]: Like[] }>({});
  const [likeAnimation, setLikeAnimation] = useState<{ [key: string]: boolean }>({});
  const [connections, setConnections] = useState<string[]>([]);
  const [showVentureModal, setShowVentureModal] = useState(false);
  const [showThreadedComments, setShowThreadedComments] = useState<{ [key: string]: boolean }>({});
  
  // Edit, Delete, Report states
  const [editingConfession, setEditingConfession] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedConfessionForReport, setSelectedConfessionForReport] = useState<any>(null);
  const [reportReason, setReportReason] = useState('');

  const sendHeartfeltNotification = async (
    recipientId: string, 
    type: 'hug' | 'comment' | 'mention' | 'hug_on_your_liked_post',
    senderName: string,
    confessionId?: string,
    additionalInfo?: string
  ) => {
    if (recipientId === user?.id) return; // Don't notify self

    let title = '';
    let message = '';

    switch (type) {
      case 'hug':
        title = 'Someone just hugged your message! 🫂✨';
        message = `${senderName} just sent a hug to your message!`;
        break;
      case 'comment':
        title = 'New comment on your message 💬';
        message = `${senderName} left a comment — someone's thinking about you!`;
        break;
      case 'mention':
        title = 'You were mentioned in a comment 📢';
        message = `${senderName} mentioned you in a comment!`;
        break;
      case 'hug_on_your_liked_post':
        title = 'New hug on a post you liked! 🥰';
        message = `${senderName} liked your post!`;
        break;
    }

    try {
      await supabase
        .from('notifications')
        .insert({
          user_id: recipientId,
          type: type,
          title: title,
          message: message,
          related_user_id: user?.id,
          confession_id: confessionId
        });
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  };

  const handleReply = async (commentId: string, replyText: string) => {
    if (!user || !replyText.trim()) return;

    // Find the original comment to get the confession ID and author
    let confessionId = '';
    let originalCommentAuthor = '';
    
    Object.entries(comments).forEach(([cId, commentList]) => {
      const comment = commentList.find(c => c.id === commentId);
      if (comment) {
        confessionId = cId;
        originalCommentAuthor = comment.user_id;
      }
    });

    if (!confessionId) {
      console.error('Could not find confession for comment');
      return;
    }

    // Create the reply mention text
    const originalAuthorName = userNames[originalCommentAuthor] || 'Someone';
    const mentionText = `@${originalAuthorName} ${replyText}`;
    
    // Add the reply as a new comment
    const { data, error } = await supabase
      .from('confession_comments')
      .insert({
        user_id: user.id,
        confession_id: confessionId,
        parent_comment_id: commentId,
        message: mentionText.trim()
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding reply:', error);
      toast({
        title: 'Error',
        description: 'Failed to post reply. Please try again.',
        variant: 'destructive',
      });
      return;
    }

    if (data) {
      // Update comments immediately for real-time feel
      setComments(prev => ({
        ...prev,
        [confessionId]: [...(prev[confessionId] || []), data]
      }));

      // Ensure the current user's name is available immediately
      if (!userNames[user.id]) {
        setUserNames(prev => ({
          ...prev,
          [user.id]: user.user_metadata?.full_name || user.email || 'You'
        }));
        setUserProfiles(prev => ({
          ...prev,
          [user.id]: { 
            name: user.user_metadata?.full_name || user.email || 'You',
            avatar_url: user.user_metadata?.avatar_url
          }
        }));
      }

      // Send notification to the original commenter
      if (originalCommentAuthor && originalCommentAuthor !== user.id) {
        await sendHeartfeltNotification(
          originalCommentAuthor,
          'mention',
          userNames[user.id] || 'Someone',
          confessionId
        );
      }

      toast({
        title: 'Reply posted! 💬',
        description: 'Your reply has been shared!',
      });
    }
  };

  const fetchUserNames = async (userIds: string[]) => {
    try {
      const uniqueUserIds = [...new Set(userIds)];
      const names: UserNames = {};
      const profiles: UserProfiles = {};

      // Include current user info if available
      if (user && uniqueUserIds.includes(user.id)) {
        const currentUserName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'You';
        names[user.id] = currentUserName;
        profiles[user.id] = {
          name: currentUserName,
          avatar_url: user.user_metadata?.avatar_url
        };
      }

      // Fetch names from onboarding_data table first
      const { data: onboardingData, error: onboardingError } = await supabase
        .from('onboarding_data')
        .select('user_id, full_name')
        .in('user_id', uniqueUserIds);

      if (onboardingData) {
        onboardingData.forEach(item => {
          if (item.full_name) {
            names[item.user_id] = item.full_name;
            profiles[item.user_id] = { 
              name: item.full_name,
              avatar_url: profiles[item.user_id]?.avatar_url 
            };
          }
        });
      }

      // For all users, fetch profile data including avatar_url
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .in('id', uniqueUserIds);

      if (profileData) {
        profileData.forEach(profile => {
          const userName = profile.full_name || names[profile.id];
          if (userName) {
            names[profile.id] = userName;
            profiles[profile.id] = {
              name: userName,
              avatar_url: profile.avatar_url
            };
          }
        });
      }

      // Set fallback names for users without names (but avoid "Anonymous" for logged user)
      uniqueUserIds.forEach(userId => {
        if (!names[userId]) {
          if (userId === user?.id) {
            const fallbackName = user.email?.split('@')[0] || 'You';
            names[userId] = fallbackName;
            profiles[userId] = { 
              name: fallbackName,
              avatar_url: user.user_metadata?.avatar_url 
            };
          } else {
            names[userId] = 'Anonymous Founder';
            profiles[userId] = { name: 'Anonymous Founder' };
          }
        }
      });

      setUserNames(names);
      setUserProfiles(profiles);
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

  const fetchConnections = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('connections')
        .select('requester_id, recipient_id, status')
        .or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .eq('status', 'accepted');

      if (error) {
        console.error('Error fetching connections:', error);
        return;
      }

      const connectedUserIds = data?.map(connection => 
        connection.requester_id === user.id ? connection.recipient_id : connection.requester_id
      ) || [];
      
      setConnections(connectedUserIds);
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

        // Send heartfelt notification to post author
        await sendHeartfeltNotification(
          authorId, 
          'hug', 
          userNames[user.id] || 'Someone',
          confessionId
        );

        // Send notifications to all existing huggers about the new hug
        const existingHuggers = likes[confessionId] || [];
        const senderName = userNames[user.id] || 'Someone';
        
        for (const hugger of existingHuggers) {
          if (hugger.user_id !== user.id && hugger.user_id !== authorId) {
            await sendHeartfeltNotification(
              hugger.user_id,
              'hug_on_your_liked_post',
              senderName,
              confessionId
            );
          }
        }

        toast({
          title: 'Hug sent! 💞',
          description: 'Your love has been delivered!',
        });
      }
    }
  };

  const handleComment = async (confessionId: string, commentText: string, mentionedUsers: string[]) => {
    if (!user || !commentText.trim()) {
      toast({
        title: 'Authentication Required',
        description: 'Please sign in to post comments.',
        variant: 'destructive',
      });
      return;
    }

    console.log('Attempting to add comment:', {
      user_id: user.id,
      confession_id: confessionId,
      message: commentText.trim()
    });

    const { data, error } = await supabase
      .from('confession_comments')
      .insert({
        user_id: user.id,
        confession_id: confessionId,
        message: commentText.trim()
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding comment:', error);
      console.error('Error details:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
      toast({
        title: 'Error',
        description: `Failed to post comment: ${error.message}`,
        variant: 'destructive',
      });
      return;
    }

    if (data) {
      // Update comments immediately for real-time feel
      setComments(prev => ({
        ...prev,
        [confessionId]: [...(prev[confessionId] || []), data]
      }));

      // Ensure the current user's name is available immediately
      if (!userNames[user.id]) {
        setUserNames(prev => ({
          ...prev,
          [user.id]: user.user_metadata?.full_name || user.email || 'You'
        }));
        setUserProfiles(prev => ({
          ...prev,
          [user.id]: { 
            name: user.user_metadata?.full_name || user.email || 'You',
            avatar_url: user.user_metadata?.avatar_url
          }
        }));
      }

      // Find the confession author
      const confession = confessions.find(c => c.id === confessionId);
      if (confession?.user_id) {
        // Notify post owner
        await sendHeartfeltNotification(
          confession.user_id,
          'comment',
          userNames[user.id] || 'Someone',
          confessionId
        );
      }

      // Notify mentioned users
      for (const mentionedUsername of mentionedUsers) {
        // Find user ID by username (simplified - in a real app you'd have a proper user lookup)
        const mentionedUserId = Object.keys(userNames).find(
          userId => userNames[userId].toLowerCase().includes(mentionedUsername.toLowerCase())
        );
        
        if (mentionedUserId) {
          await sendHeartfeltNotification(
            mentionedUserId,
            'mention',
            userNames[user.id] || 'Someone',
            confessionId
          );
        }
      }

      toast({
        title: 'Comment posted! 💬',
        description: 'Your thoughts have been shared!',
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

  // Edit, Delete, Report handlers
  const handleEditConfession = (confessionId: string, currentMessage: string) => {
    setEditingConfession(confessionId);
    setEditText(currentMessage);
  };

  const handleSaveEdit = async () => {
    if (!user || !editingConfession || !editText.trim()) return;

    try {
      const { error } = await supabase
        .from('venture_confessions')
        .update({ 
          message: editText.trim(),
          updated_at: new Date().toISOString()
        })
        .eq('id', editingConfession)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error updating confession:', error);
        toast({
          title: 'Error',
          description: 'Failed to update message. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      // Update local state
      setConfessions(prev => prev.map(confession => 
        confession.id === editingConfession 
          ? { ...confession, message: editText.trim() }
          : confession
      ));

      setEditingConfession(null);
      setEditText('');

      toast({
        title: 'Message updated! ✏️',
        description: 'Your message has been successfully updated.',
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

  const handleCancelEdit = () => {
    setEditingConfession(null);
    setEditText('');
  };

  const handleDeleteConfession = async (confessionId: string) => {
    if (!user) return;

    try {
      // First delete associated comments
      await supabase
        .from('confession_comments')
        .delete()
        .eq('confession_id', confessionId);

      // Then delete associated likes
      await supabase
        .from('confession_likes')
        .delete()
        .eq('confession_id', confessionId);

      // Finally delete the confession
      const { error } = await supabase
        .from('venture_confessions')
        .delete()
        .eq('id', confessionId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error deleting confession:', error);
        toast({
          title: 'Error',
          description: 'Failed to delete message. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      // Remove from local state
      setConfessions(prev => prev.filter(confession => confession.id !== confessionId));
      
      // Clean up related state
      setLikes(prev => {
        const newLikes = { ...prev };
        delete newLikes[confessionId];
        return newLikes;
      });
      
      setComments(prev => {
        const newComments = { ...prev };
        delete newComments[confessionId];
        return newComments;
      });

      toast({
        title: 'Message deleted! 🗑️',
        description: 'Your message has been successfully removed.',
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

  const handleReportConfession = (confessionId: string) => {
    setSelectedConfessionForReport(confessions.find(c => c.id === confessionId));
    setReportModalOpen(true);
  };

  useEffect(() => {
    fetchConnections();
    fetchConfessions();
  }, [refreshTrigger, user]);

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
        
        // Create hugged by users array for display with avatar URLs
        const huggedByUsers = confessionLikes.map(like => ({
          user_id: like.user_id,
          userName: userNames[like.user_id] || 'Anonymous',
          avatar_url: userProfiles[like.user_id]?.avatar_url
        }));
        
        return (
          <Card 
            key={confession.id} 
            className="border-0 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
            data-confession-id={confession.id}
          >
            {likeAnimation[confession.id] && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <Heart className="h-20 w-20 text-red-500 animate-ping" fill="currentColor" />
              </div>
            )}
            
            <CardContent className="p-6">
              <div className="flex items-start space-x-4" data-confession-id={confession.id}>
                <Avatar className="h-12 w-12">
                  {userProfiles[confession.user_id]?.avatar_url && (
                    <AvatarImage 
                      src={userProfiles[confession.user_id].avatar_url} 
                      alt={userProfiles[confession.user_id].name}
                    />
                  )}
                  <AvatarFallback className="bg-gradient-to-br from-purple-400 to-pink-400 text-white font-semibold">
                    {userProfiles[confession.user_id]?.name?.substring(0, 2)?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900 truncate">
                        {userProfiles[confession.user_id]?.name || 'Anonymous User'}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {formatDistanceToNow(new Date(confession.created_at), { addSuffix: true })}
                      </p>
                    </div>
                      {/* Three dots menu */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                         <DropdownMenuContent align="end" className="bg-card border border-border shadow-lg z-50">
                           {confession.user_id === user?.id ? (
                             <>
                                <DropdownMenuItem 
                                  onClick={() => handleEditConfession(confession.id, confession.message)}
                                >
                                  <Edit2 className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-red-600"
                                  onClick={() => handleDeleteConfession(confession.id)}
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                             </>
                           ) : (
                             <DropdownMenuItem 
                               onClick={() => {
                                 setSelectedConfessionForReport(confession);
                                 setReportModalOpen(true);
                               }}
                             >
                               <Flag className="mr-2 h-4 w-4" />
                               Report
                             </DropdownMenuItem>
                           )}
                         </DropdownMenuContent>
                      </DropdownMenu>
               </div>

                  {/* Message Content - Edit Mode or Display Mode */}
                  {editingConfession === confession.id ? (
                    <div className="mb-4 space-y-3">
                      <Textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="min-h-[100px] resize-none text-sm"
                        placeholder="Edit your message..."
                      />
                      <div className="flex items-center space-x-2">
                        <Button 
                          size="sm" 
                          onClick={handleSaveEdit}
                          className="bg-[#4876F2] hover:bg-green-700 text-white"
                        >
                          <Save className="h-4 w-4 mr-1" />
                          Save
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={handleCancelEdit}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-800 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
                      {expanded[confession.id]
                        ? confession.message
                        : confession.message.length > 300
                        ? `${confession.message.slice(0, 300)}...`
                        : confession.message}
                    </p>
                  )}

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

                  {/* Enhanced Hug Display */}
                  <HugDisplay 
                    hugCount={confessionLikes.length}
                    huggedByUsers={huggedByUsers}
                  />

                  {/* Button Row */}
                  <div className="flex items-center flex-wrap gap-2 mb-4 ">
                    <button 
                      onClick={() => handleLike(confession.id, confession.user_id)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-200 hover:scale-105 ${
                        isLiked 
                          ? 'bg-red-50 text-red-600 border border-red-200 shadow-sm' 
                          : 'bg-pink-50 text-pink-600 hover:bg-pink-100 border border-pink-200'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isLiked ? 'fill-current animate-pulse' : ''}`} />
                      <span className="font-medium">Send Hug</span>
                    </button>

                    <button 
                      onClick={() => toggleComments(confession.id)}
                      className="flex items-center space-x-2 px-4 py-2 border border-[#6634F2] text-gray-700 rounded-full hover:bg-gray-50 transition-all duration-200 hover:scale-105"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Comment ({confessionComments.length})</span>
                    </button>

                    {/* Only show connect button if user is not already connected and it's not their own post */}
                    {confession.user_id !== user?.id && !connections.includes(confession.user_id) && (
                      <button 
                        onClick={() => handleConnect(confession.user_id)}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 border border-[#3467F1] rounded-full hover:bg-blue-100 transition-all duration-200 hover:scale-105"
                      >
                        <Handshake className="h-4 w-4" />
                        <span>Connect</span>
                      </button>
                    )}

                    <button 
                      onClick={() => setShowVentureModal(true)}
                      className="flex items-center space-x-2 px-5 py-2 bg-[rgba(0,199,190,0.1)] border border-[rgba(0, 199, 190, 1)] text-block-600 rounded-full hover:bg-yellow-100 transition-all duration-300 hover:scale-105 shadow-sm"
                    >
                      <Lightbulb className="h-4 w-4" />
                      <span className="font-medium">Revive This Idea</span>
                    </button>
                  </div>

                  {/* Enhanced Comments Section */}
                  {showComments[confession.id] && (
                    <div className="border-t pt-4 space-y-4">
                      {/* Enhanced Comment Input */}
                      <CommentInput
                        currentUserName={userNames[user?.id || ''] || 'You'}
                        currentUserId={user?.id || ''}
                        currentUserAvatar={userProfiles[user?.id || '']?.avatar_url}
                        onSubmit={(comment, mentionedUsers) => handleComment(confession.id, comment, mentionedUsers)}
                      />

                      {/* Enhanced Comments List with Progressive Loading */}
                      {confessionComments.length > 0 && (
                        <div className="space-y-3">
                       <CommentsList
                         comments={confessionComments.slice(0, 3)}
                         userNames={userNames}
                         userProfiles={userProfiles}
                         currentUserId={user?.id || ''}
                         currentUserName={userNames[user?.id || ''] || 'You'}
                         currentUserAvatar={userProfiles[user?.id || '']?.avatar_url}
                         onReply={handleReply}
                         onEditComment={async (commentId: string, newMessage: string) => {
                           try {
                             const { error } = await supabase
                               .from('confession_comments')
                               .update({ message: newMessage })
                               .eq('id', commentId)
                               .eq('user_id', user?.id);
                             
                             if (error) throw error;
                             
                             // Update local state
                             setComments(prev => ({
                               ...prev,
                               [confession.id]: prev[confession.id]?.map(comment =>
                                 comment.id === commentId ? { ...comment, message: newMessage } : comment
                               ) || []
                             }));
                           } catch (error) {
                             console.error('Error updating comment:', error);
                           }
                         }}
                         onDeleteComment={async (commentId: string) => {
                           try {
                             const { error } = await supabase
                               .from('confession_comments')
                               .delete()
                               .eq('id', commentId)
                               .eq('user_id', user?.id);
                             
                             if (error) throw error;
                             
                             // Update local state
                             setComments(prev => ({
                               ...prev,
                               [confession.id]: prev[confession.id]?.filter(comment => comment.id !== commentId) || []
                             }));
                           } catch (error) {
                             console.error('Error deleting comment:', error);
                           }
                         }}
                       />
                          {confessionComments.length > 3 && (
                            <div className="flex justify-center">
                              <Button
                                variant="ghost"
                                onClick={() => {
                                  // Show all comments by passing all comments to CommentsList
                                  const fullCommentsList = document.querySelector(`[data-confession-id="${confession.id}"] .full-comments-list`);
                                  if (fullCommentsList) {
                                    fullCommentsList.classList.remove('hidden');
                                    (fullCommentsList.previousElementSibling as HTMLElement).style.display = 'none';
                                  }
                                }}
                                className="text-sm text-blue-600 hover:text-blue-800"
                              >
                                See {confessionComments.length - 3} more comments
                              </Button>
                            </div>
                          )}
                          {confessionComments.length > 3 && (
                             <div className="hidden full-comments-list">
                               <CommentsList
                                 comments={confessionComments}
                                 userNames={userNames}
                                 userProfiles={userProfiles}
                                 currentUserId={user?.id || ''}
                                 currentUserName={userNames[user?.id || ''] || 'You'}
                                 currentUserAvatar={userProfiles[user?.id || '']?.avatar_url}
                                 onReply={handleReply}
                                 onEditComment={async (commentId: string, newMessage: string) => {
                                   try {
                                     const { error } = await supabase
                                       .from('confession_comments')
                                       .update({ message: newMessage })
                                       .eq('id', commentId)
                                       .eq('user_id', user?.id);
                                     
                                     if (error) throw error;
                                     
                                     // Update local state
                                     setComments(prev => ({
                                       ...prev,
                                       [confession.id]: prev[confession.id]?.map(comment =>
                                         comment.id === commentId ? { ...comment, message: newMessage } : comment
                                       ) || []
                                     }));
                                   } catch (error) {
                                     console.error('Error updating comment:', error);
                                   }
                                 }}
                                 onDeleteComment={async (commentId: string) => {
                                   try {
                                     const { error } = await supabase
                                       .from('confession_comments')
                                       .delete()
                                       .eq('id', commentId)
                                       .eq('user_id', user?.id);
                                     
                                     if (error) throw error;
                                     
                                     // Update local state
                                     setComments(prev => ({
                                       ...prev,
                                       [confession.id]: prev[confession.id]?.filter(comment => comment.id !== commentId) || []
                                     }));
                                   } catch (error) {
                                     console.error('Error deleting comment:', error);
                                   }
                                 }}
                               />
                             </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
      
      {/* Venture Creation Modal */}
      <VentureCreationModal
        open={showVentureModal}
        onOpenChange={setShowVentureModal}
        onVentureCreated={() => {
          toast({
            title: "Venture Created! 🚀",
            description: "Your new venture idea has been brought to life!",
          });
        }}
      />

      
      <ReportModal
        open={reportModalOpen}
        onOpenChange={setReportModalOpen}
        messageId={selectedConfessionForReport?.id || ''}
        messageContent={selectedConfessionForReport?.message || ''}
      />
    </div>
  );
};
