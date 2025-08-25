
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
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const insertEmoji = (emoji: string) => {
    const textarea = textareaRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newText = comment.slice(0, start) + emoji + comment.slice(end);
      setComment(newText);
      
      // Set cursor position after emoji
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + emoji.length, start + emoji.length);
      }, 0);
    }
    setShowEmojiPicker(false);
  };

  // 🔥 Extended emoji collection
const commonEmojis = [
  // 😀 Faces & Expressions
  '😀','😃','😄','😁','😆','🥹','🥲','🤣','🥳','😎','🤩','🥰',
  '😘','😗','😙','😚','🙂','🙃','😉','😌','😏','😒','😞','😔',
  '😢','😭','😤','😠','😡','🤯','😳','🥺','🤔','🤨','😐','😑',
  '😶','🙄','😬','😴','🤤','😪','😷','🤒','🤕','🤢','🤮','🤧',

  // ✋ Hands & Gestures
  '👍','👎','👌','✌️','🤞','🤟','🤘','🤙','👏','🙌','👐','🤲',
  '🙏','👊','🤛','🤜','💪','✍️','🤳','👋','🤚','🖐️','✋','🖖',

  // ❤️ Love & Symbols
  '❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎',
  '💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟',

  // 🎉 Activities & Objects
  '🎉','🎊','🎂','🍰','🎁','🎈','🏆','🥇','🥈','🥉',
  '⚽','🏀','🏈','⚾','🎾','🏐','🏉','🎱','🎮','🎲',
  '♟️','🎯','🎻','🎸','🥁',

  // 🌍 Nature & Travel
  '🌍','🌎','🌏','🌞','🌝','🌜','🌛','🌟','✨','⚡','🔥','🌈',
  '☀️','🌤️','🌧️','⛈️','❄️','☃️','🌪️','🌊','🌸','🌺',
  '🌻','🌼','🌷','🌹','🌱','🌴','🌵','🍀','🍁','🍂','🍃',

  // 🚗 Vehicles & Transport
  '🚀','✈️','🚗','🚕','🚌','🚎','🏎️','🚓','🚑','🚒',
  '🚲','🛵','🏍️','🚂','🚢'
];


  return (
    <div className="flex space-x-3 bg-muted/50 rounded-lg p-3">
      <Avatar className="h-8 w-8">
        {currentUserAvatar && (
          <AvatarImage 
            src={currentUserAvatar} 
            alt={`${currentUserName}'s profile`}
            className="object-cover"
          />
        )}
        <AvatarFallback className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-xs">
          {currentUserName.substring(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 flex space-x-2">
        <Textarea
          ref={textareaRef}
          placeholder={placeholder}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onKeyDown={handleKeyDown}
          className="min-h-[60px] resize-none text-foreground"
        />
        <div className="flex flex-col space-y-2">
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={!comment.trim()}
            className="transition-all duration-200 hover:scale-105"
          >
            <Send className="h-4 w-4" />
          </Button>
          <div className="relative">
            <Button 
              size="sm" 
              variant="ghost" 
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <Smile className="h-4 w-4" />
            </Button>
            {showEmojiPicker && (
             <div className="absolute bottom-full right-0 mb-2 bg-background border rounded-lg shadow-lg p-3 z-50 w-72 max-h-[250px] overflow-y-scroll">
                <div className="grid grid-cols-8 gap-2">
                  {commonEmojis.map((emoji, index) => (
                    <button
                      key={index}
                      onClick={() => insertEmoji(emoji)}
                      className="text-lg hover:bg-muted rounded p-1 transition-colors"
                      type="button"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
