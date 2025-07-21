import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatDistanceToNow } from 'date-fns';
import { Reply, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface ThreadedComment {
  id: string;
  user_id: string;
  confession_id: string;
  parent_comment_id: string | null;
  message: string;
  created_at: string;
  updated_at: string;
  user_name: string;
  user_avatar: string | null;
  reply_count: number;
}

interface ThreadedCommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  confessionId: string;
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
}

export const ThreadedCommentsModal: React.FC<ThreadedCommentsModalProps> = ({
  isOpen,
  onClose,
  confessionId,
  currentUserId,
  currentUserName,
  currentUserAvatar
}) => {
  const [comments, setComments] = useState<ThreadedComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && confessionId) {
      fetchComments();
    }
  }, [isOpen, confessionId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('get_comment_thread', {
        confession_uuid: confessionId
      });

      if (error) throw error;
      setComments(data || []);
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast({
        title: "Error",
        description: "Failed to load comments",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      const { error } = await supabase
        .from('confession_comments')
        .insert({
          confession_id: confessionId,
          user_id: currentUserId,
          message: newComment.trim(),
          parent_comment_id: null
        });

      if (error) throw error;

      setNewComment('');
      await fetchComments();
      
      toast({
        title: "Success",
        description: "Comment added successfully!"
      });
    } catch (error) {
      console.error('Error adding comment:', error);
      toast({
        title: "Error",
        description: "Failed to add comment",
        variant: "destructive"
      });
    }
  };

  const handleAddReply = async (parentCommentId: string) => {
    if (!replyText.trim()) return;

    try {
      const { error } = await supabase
        .from('confession_comments')
        .insert({
          confession_id: confessionId,
          user_id: currentUserId,
          message: replyText.trim(),
          parent_comment_id: parentCommentId
        });

      if (error) throw error;

      setReplyText('');
      setReplyingTo(null);
      await fetchComments();
      
      toast({
        title: "Success",
        description: "Reply added successfully!"
      });
    } catch (error) {
      console.error('Error adding reply:', error);
      toast({
        title: "Error",
        description: "Failed to add reply",
        variant: "destructive"
      });
    }
  };

  const toggleReplies = (commentId: string) => {
    const newExpanded = new Set(expandedReplies);
    if (newExpanded.has(commentId)) {
      newExpanded.delete(commentId);
    } else {
      newExpanded.add(commentId);
    }
    setExpandedReplies(newExpanded);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  const renderComment = (comment: ThreadedComment, isReply = false) => {
    const replies = comments.filter(c => c.parent_comment_id === comment.id);
    const isExpanded = expandedReplies.has(comment.id);

    return (
      <div key={comment.id} className={`${isReply ? 'ml-8 border-l-2 border-gray-100 pl-4' : ''}`}>
        <div className="flex space-x-3 mb-3">
          <Avatar className="h-8 w-8">
            {comment.user_avatar && (
              <AvatarImage 
                src={comment.user_avatar} 
                alt={`${comment.user_name}'s profile`}
                className="object-cover"
              />
            )}
            <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-600 text-white text-xs">
              {getInitials(comment.user_name || 'Anonymous')}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-sm text-gray-900">
                    {comment.user_name || 'Anonymous'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                  </span>
                </div>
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
              <p className="text-sm text-gray-800 leading-relaxed">
                {comment.message}
              </p>
            </div>

            {/* Reply Input */}
            {replyingTo === comment.id && (
              <div className="mt-3 flex space-x-2 bg-gray-50 rounded-lg p-2">
                <Avatar className="h-6 w-6">
                  {currentUserAvatar && (
                    <AvatarImage 
                      src={currentUserAvatar} 
                      alt={`${currentUserName}'s profile`}
                      className="object-cover"
                    />
                  )}
                  <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-600 text-white text-xs">
                    {getInitials(currentUserName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 flex space-x-2">
                  <Textarea
                    placeholder={`Reply to ${comment.user_name}...`}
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

            {/* Show/Hide Replies Button */}
            {replies.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleReplies(comment.id)}
                className="mt-2 text-blue-600 hover:text-blue-800 text-xs"
              >
                {isExpanded ? (
                  <>
                    <ChevronUp className="h-3 w-3 mr-1" />
                    Hide {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3 w-3 mr-1" />
                    Show {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
                  </>
                )}
              </Button>
            )}

            {/* Render Replies */}
            {isExpanded && replies.map(reply => renderComment(reply, true))}
          </div>
        </div>
      </div>
    );
  };

  const topLevelComments = comments.filter(comment => !comment.parent_comment_id);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Comments & Replies</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading comments...</div>
          ) : topLevelComments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No comments yet. Be the first to comment!</div>
          ) : (
            topLevelComments.map(comment => renderComment(comment))
          )}
        </div>

        {/* Add New Comment */}
        <div className="border-t pt-4 mt-4">
          <div className="flex space-x-3">
            <Avatar className="h-8 w-8">
              {currentUserAvatar && (
                <AvatarImage 
                  src={currentUserAvatar} 
                  alt={`${currentUserName}'s profile`}
                  className="object-cover"
                />
              )}
              <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-600 text-white text-xs">
                {getInitials(currentUserName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 flex space-x-2">
              <Textarea
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[80px] resize-none"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAddComment();
                  }
                }}
              />
              <Button
                onClick={handleAddComment}
                disabled={!newComment.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};