
import React, { useState, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Smile } from 'lucide-react';

interface CommentInputProps {
  currentUserName: string;
  currentUserId: string;
  currentUserAvatar?: string;
  onSubmit: (comment: string, mentionedUsers: string[]) => void;
  placeholder?: string;
}

export const CommentInput: React.FC<CommentInputProps> = ({
  currentUserName,
  currentUserId,
  currentUserAvatar,
  onSubmit,
  placeholder = "Write a comment... Use @username to mention someone 💬"
}) => {
  const [comment, setComment] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const extractMentions = (text: string): string[] => {
    const mentionRegex = /@(\w+)/g;
    const mentions: string[] = [];
    let match;
    
    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push(match[1]);
    }
    
    return mentions;
  };

  const handleSubmit = () => {
    if (!comment.trim()) return;
    
    const mentionedUsers = extractMentions(comment);
    onSubmit(comment.trim(), mentionedUsers);
    setComment('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex space-x-3 bg-gray-50 rounded-lg p-3">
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
          ref={textareaRef}
          placeholder={placeholder}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onKeyPress={handleKeyPress}
          className="min-h-[60px] resize-none border-gray-200 focus:border-blue-300 rounded-lg bg-white"
        />
        <div className="flex flex-col space-y-2">
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={!comment.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 hover:scale-105"
          >
            <Send className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="ghost" className="text-gray-500 hover:text-gray-700">
            <Smile className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
