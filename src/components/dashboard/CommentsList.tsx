
import React, { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatDistanceToNow } from 'date-fns';
import { Reply, Send } from 'lucide-react';

interface Comment {
  id: string;
  message: string;
  user_id: string;
  confession_id: string;
  created_at: string;
  parent_comment_id?: string;
}

interface CommentsListProps {
  comments: Comment[];
  userNames: { [userId: string]: string };
  userProfiles: { [userId: string]: { name: string; avatar_url?: string } };
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  onReply: (commentId: string, replyText: string) => void;
}

export const CommentsList: React.FC<CommentsListProps> = ({ 
  comments, 
  userNames, 
  userProfiles, 
  currentUserId, 
  currentUserName, 
  currentUserAvatar,
  onReply 
}) => {
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const handleReplySubmit = (commentId: string) => {
    if (!replyText.trim()) return;
    onReply(commentId, replyText.trim());
    setReplyText('');
    setReplyingTo(null);
  };

  const renderCommentWithMentions = (text: string) => {
    const mentionRegex = /@(\w+)/g;
    const parts = text.split(mentionRegex);
    
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        // This is a username (odd indices after split)
        return (
          <span key={index} className="text-blue-600 font-medium hover:text-blue-800 cursor-pointer">
            @{part}
          </span>
        );
      }
      return part;
    });
  };

  // Separate top-level comments and replies
  const topLevelComments = comments.filter(comment => !comment.parent_comment_id);
  const replies = comments.filter(comment => comment.parent_comment_id);

  // Group replies by parent comment
  const repliesByParent = replies.reduce((acc, reply) => {
    if (!acc[reply.parent_comment_id!]) {
      acc[reply.parent_comment_id!] = [];
    }
    acc[reply.parent_comment_id!].push(reply);
    return acc;
  }, {} as { [parentId: string]: Comment[] });

  const renderComment = (comment: Comment, isReply = false) => (
    <div key={comment.id} className={`flex space-x-3 animate-fade-in ${isReply ? 'ml-8 mt-3' : ''}`}>
      <Avatar className={`${isReply ? 'h-6 w-6' : 'h-8 w-8'}`}>
        {userProfiles[comment.user_id]?.avatar_url && (
          <AvatarImage 
            src={userProfiles[comment.user_id].avatar_url} 
            alt={`${userNames[comment.user_id]}'s profile`}
            className="object-cover"
          />
        )}
        <AvatarFallback className={`bg-gradient-to-r from-purple-500 to-pink-600 text-white ${isReply ? 'text-xs' : 'text-xs'}`}>
          {(userProfiles[comment.user_id]?.name || userNames[comment.user_id] || 'AF').substring(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className={`bg-white rounded-lg p-3 shadow-sm border border-gray-100 ${isReply ? 'bg-gray-50 border-gray-200' : ''}`}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <span className={`font-medium ${isReply ? 'text-xs' : 'text-sm'} text-gray-900`}>
                {userProfiles[comment.user_id]?.name || userNames[comment.user_id] || 'Anonymous Founder'}
              </span>
              <span className="text-xs text-gray-500">
                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
              </span>
            </div>
            {!isReply && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                className="text-xs text-gray-500 hover:text-blue-600 h-auto p-1"
              >
                <Reply className="h-3 w-3 mr-1" />
                Reply
              </Button>
            )}
          </div>
          <p className={`${isReply ? 'text-xs' : 'text-sm'} text-gray-800 leading-relaxed`}>
            {renderCommentWithMentions(comment.message)}
          </p>
        </div>
        
        {/* Reply Input */}
        {!isReply && replyingTo === comment.id && (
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
                placeholder={`Reply to ${userProfiles[comment.user_id]?.name || userNames[comment.user_id] || 'this founder'}...`}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="min-h-[60px] resize-none text-sm"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleReplySubmit(comment.id);
                  }
                }}
              />
              <Button
                size="sm"
                onClick={() => handleReplySubmit(comment.id)}
                disabled={!replyText.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Send className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      {topLevelComments.reverse().map((comment) => (
        <div key={comment.id} className="space-y-3">
          {renderComment(comment)}
          
          {/* Render nested replies */}
          {repliesByParent[comment.id] && (
            <div className="space-y-2">
              {repliesByParent[comment.id].map((reply) => 
                renderComment(reply, true)
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
