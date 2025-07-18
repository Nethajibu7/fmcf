import React, { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Smile, AtSign } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface User {
  id: string;
  full_name: string;
}

interface EnhancedCommentInputProps {
  currentUserName: string;
  currentUserId: string;
  onSubmit: (comment: string, mentionedUsers: string[]) => void;
  placeholder?: string;
  connections?: string[];
}

export const EnhancedCommentInput: React.FC<EnhancedCommentInputProps> = ({
  currentUserName,
  currentUserId,
  onSubmit,
  placeholder = "Write a comment... Use @ to mention someone 💬",
  connections = []
}) => {
  const [comment, setComment] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionSearch, setMentionSearch] = useState('');
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [mentionStartPos, setMentionStartPos] = useState<number>(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Fetch available users for mentions
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name')
          .not('full_name', 'is', null)
          .limit(20);

        if (data && !error) {
          setAvailableUsers(data);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUsers();
  }, []);

  // Filter users based on search
  useEffect(() => {
    if (mentionSearch) {
      const filtered = availableUsers.filter(user =>
        user.full_name.toLowerCase().includes(mentionSearch.toLowerCase())
      );
      setFilteredUsers(filtered.slice(0, 5));
    } else {
      setFilteredUsers([]);
    }
  }, [mentionSearch, availableUsers]);

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;
    
    setComment(value);

    // Check for @ mentions
    const lastAtPos = value.lastIndexOf('@', cursorPos - 1);
    
    if (lastAtPos !== -1) {
      const textAfterAt = value.substring(lastAtPos + 1, cursorPos);
      
      // Only show mentions if we're directly after @ and there's no space
      if (!textAfterAt.includes(' ') && textAfterAt.length <= 20) {
        setMentionStartPos(lastAtPos);
        setMentionSearch(textAfterAt);
        setShowMentions(true);
      } else {
        setShowMentions(false);
      }
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (user: User) => {
    const beforeMention = comment.substring(0, mentionStartPos);
    const afterCursor = comment.substring(textareaRef.current?.selectionStart || comment.length);
    
    const newComment = `${beforeMention}@${user.full_name} ${afterCursor}`;
    setComment(newComment);
    setShowMentions(false);
    
    // Focus back to textarea
    setTimeout(() => {
      textareaRef.current?.focus();
      const newPos = beforeMention.length + user.full_name.length + 2;
      textareaRef.current?.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const extractMentions = (text: string): string[] => {
    const mentionRegex = /@([^\s@]+)/g;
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
    setShowMentions(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (showMentions && filteredUsers.length > 0) {
      if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        insertMention(filteredUsers[0]);
        return;
      }
      if (e.key === 'Escape') {
        setShowMentions(false);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="relative">
      <div className="flex space-x-3 bg-gray-50 rounded-lg p-3">
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-600 text-white text-xs">
            {currentUserName.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 flex space-x-2">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              placeholder={placeholder}
              value={comment}
              onChange={handleCommentChange}
              onKeyDown={handleKeyPress}
              className="min-h-[60px] resize-none border-gray-200 focus:border-blue-300 rounded-lg bg-white pr-8"
            />
            {comment.includes('@') && (
              <AtSign className="absolute right-2 top-2 h-4 w-4 text-blue-500" />
            )}
          </div>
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

      {/* Mention Dropdown */}
      {showMentions && filteredUsers.length > 0 && (
        <div className="absolute z-50 left-12 top-full mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              onClick={() => insertMention(user)}
              className="flex items-center space-x-2 px-3 py-2 hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <Avatar className="h-6 w-6">
                <AvatarFallback className="bg-gradient-to-r from-purple-400 to-pink-500 text-white text-xs">
                  {user.full_name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm text-gray-700">@{user.full_name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};