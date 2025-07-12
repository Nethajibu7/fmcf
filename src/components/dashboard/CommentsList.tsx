
import React from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';

interface Comment {
  id: string;
  message: string;
  user_id: string;
  confession_id: string;
  created_at: string;
}

interface CommentsListProps {
  comments: Comment[];
  userNames: { [userId: string]: string };
}

export const CommentsList: React.FC<CommentsListProps> = ({ comments, userNames }) => {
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

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <div key={comment.id} className="flex space-x-3 animate-fade-in">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-600 text-white text-xs">
              {(userNames[comment.user_id] || 'AF').substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
              <div className="flex items-center space-x-2 mb-1">
                <span className="font-medium text-sm text-gray-900">
                  {userNames[comment.user_id] || 'Anonymous'}
                </span>
                <span className="text-xs text-gray-500">
                  {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                </span>
              </div>
              <p className="text-sm text-gray-800 leading-relaxed">
                {renderCommentWithMentions(comment.message)}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
