import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ChevronDown, ChevronUp, Reply, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface Comment {
  id: string;
  message: string;
  user_id: string;
  confession_id: string;
  parent_comment_id: string | null;
  created_at: string;
  updated_at?: string;
}

interface ThreadedCommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  confessionId: string;
  userNames: { [userId: string]: string };
  userProfiles: { [userId: string]: { name: string; avatar_url?: string } };
  onCommentAdded: () => void;
}

export const ThreadedCommentsModal: React.FC<ThreadedCommentsModalProps> = ({
  isOpen,
  onClose,
  confessionId,
  userNames,
  userProfiles,
  onCommentAdded
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [expandedReplies, setExpandedReplies] = useState<{ [key: string]: boolean }>({});
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [newComment, setNewComment] = useState('');

  // Organize comments into threads
  const organizeComments = (comments: Comment[]) => {
    const parentComments = comments.filter(c => !c.parent_comment_id);
    const replies = comments.filter(c => c.parent_comment_id);
    
    return parentComments.map(parent => ({
      ...parent,
      replies: replies.filter(r => r.parent_comment_id === parent.id)
    }));
  };

  const fetchComments = async () => {
    try {
      const { data, error } = await supabase
        .from('confession_comments')
        .select('id, message, user_id, confession_id, parent_comment_id, created_at, updated_at')
        .eq('confession_id', confessionId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching comments:', error);
        return;
      }

      // Transform the data to ensure proper typing
      const transformedComments: Comment[] = (data || []).map(item => ({
        id: item.id,
        message: item.message,
        user_id: item.user_id,
        confession_id: item.confession_id,
        parent_comment_id: item.parent_comment_id,
        created_at: item.created_at,
        updated_at: item.updated_at
      }));

      setComments(transformedComments);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleAddComment = async () => {
    if (!user || !newComment.trim()) return;

    try {
      const { data, error } = await supabase
        .from('confession_comments')
        .insert({
          user_id: user.id,
          confession_id: confessionId,
          message: newComment.trim(),
          parent_comment_id: null
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding comment:', error);
        return;
      }

      if (data) {
        const newComment: Comment = {
          id: data.id,
          message: data.message,
          user_id: data.user_id,
          confession_id: data.confession_id,
          parent_comment_id: data.parent_comment_id,
          created_at: data.created_at,
          updated_at: data.updated_at
        };
        setComments(prev => [...prev, newComment]);
        setNewComment('');
        onCommentAdded();
        
        toast({
          title: 'Comment posted! 💬',
          description: 'Your thoughts have been shared!',
        });
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleAddReply = async (parentCommentId: string) => {
    if (!user || !replyText.trim()) return;

    try {
      const { data, error } = await supabase
        .from('confession_comments')
        .insert({
          user_id: user.id,
          confession_id: confessionId,
          message: replyText.trim(),
          parent_comment_id: parentCommentId
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding reply:', error);
        return;
      }

      if (data) {
        const newReply: Comment = {
          id: data.id,
          message: data.message,
          user_id: data.user_id,
          confession_id: data.confession_id,
          parent_comment_id: data.parent_comment_id,
          created_at: data.created_at,
          updated_at: data.updated_at
        };
        setComments(prev => [...prev, newReply]);
        setReplyText('');
        setReplyingTo(null);
        onCommentAdded();
        
        // Auto-expand the replies for this parent comment
        setExpandedReplies(prev => ({ ...prev, [parentCommentId]: true }));
        
        toast({
          title: 'Reply posted! 💬',
          description: 'Your reply has been shared!',
        });
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const toggleReplies = (commentId: string) => {
    setExpandedReplies(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  useEffect(() => {
    if (isOpen) {
      fetchComments();
    }
  }, [isOpen, confessionId]);

  const threaded = organizeComments(comments);
  const currentUserName = userNames[user?.id || ''] || 'You';
  const currentUserAvatar = userProfiles[user?.id || '']?.avatar_url;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Comments & Replies</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {/* Add new comment */}
          <div className="flex space-x-3 bg-gray-50 rounded-lg p-3 sticky top-0">
            <Avatar className="h-8 w-8">
              {currentUserAvatar && (
                <AvatarImage 
                  src={currentUserAvatar} 
                  alt={`${currentUserName}'s profile`}
                  className="object-cover"
                />
              )}
              <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-600 text-white text-xs">
                {currentUserName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 flex space-x-2">
              <Textarea
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[60px] resize-none"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAddComment();
                  }
                }}
              />
              <Button
                size="sm"
                onClick={handleAddComment}
                disabled={!newComment.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Comments thread */}
          <div className="space-y-4">
            {threaded.map((comment) => (
              <div key={comment.id} className="space-y-3">
                {/* Parent comment */}
                <div className="flex space-x-3 animate-fade-in">
                  <Avatar className="h-8 w-8">
                    {userProfiles[comment.user_id]?.avatar_url && (
                      <AvatarImage 
                        src={userProfiles[comment.user_id].avatar_url} 
                        alt={`${userNames[comment.user_id]}'s profile`}
                        className="object-cover"
                      />
                    )}
                    <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-600 text-white text-xs">
                      {(userNames[comment.user_id] || 'AF').substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-sm text-gray-900">
                            {userNames[comment.user_id] || 'Anonymous'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          {comment.replies && comment.replies.length > 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleReplies(comment.id)}
                              className="text-xs text-gray-500 hover:text-blue-600 h-auto p-1"
                            >
                              {expandedReplies[comment.id] ? (
                                <ChevronUp className="h-3 w-3 mr-1" />
                              ) : (
                                <ChevronDown className="h-3 w-3 mr-1" />
                              )}
                              {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                            className="text-xs text-gray-500 hover:text-blue-600 h-auto p-1"
                          >
                            <Reply className="h-3 w-3 mr-1" />
                            Reply
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-800 leading-relaxed">
                        {comment.message}
                      </p>
                    </div>
                    
                    {/* Reply input */}
                    {replyingTo === comment.id && (
                      <div className="mt-3 ml-4 flex space-x-2 bg-gray-50 rounded-lg p-2">
                        <Avatar className="h-6 w-6">
                          {currentUserAvatar && (
                            <AvatarImage 
                              src={currentUserAvatar} 
                              alt={`${currentUserName}'s profile`}
                              className="object-cover"
                            />
                          )}
                          <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-600 text-white text-xs">
                            {currentUserName.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 flex space-x-2">
                          <Textarea
                            placeholder={`Reply to ${userNames[comment.user_id]}...`}
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className="min-h-[60px] resize-none text-sm"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleAddReply(comment.id);
                              }
                            }}
                          />
                          <Button
                            size="sm"
                            onClick={() => handleAddReply(comment.id)}
                            disabled={!replyText.trim()}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            <Send className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Replies */}
                    {expandedReplies[comment.id] && comment.replies && comment.replies.length > 0 && (
                      <div className="ml-6 mt-3 space-y-3 border-l-2 border-gray-100 pl-4">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="flex space-x-3 animate-fade-in">
                            <Avatar className="h-6 w-6">
                              {userProfiles[reply.user_id]?.avatar_url && (
                                <AvatarImage 
                                  src={userProfiles[reply.user_id].avatar_url} 
                                  alt={`${userNames[reply.user_id]}'s profile`}
                                  className="object-cover"
                                />
                              )}
                              <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs">
                                {(userNames[reply.user_id] || 'AF').substring(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="bg-gray-50 rounded-lg p-2 shadow-sm">
                                <div className="flex items-center space-x-2 mb-1">
                                  <span className="font-medium text-xs text-gray-900">
                                    {userNames[reply.user_id] || 'Anonymous'}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-800 leading-relaxed">
                                  {reply.message}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};