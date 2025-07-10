
import React from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  lastMessage: string;
  timestamp: string;
  isRead: boolean;
}

interface MessageItemProps {
  message: Message;
  isSelected: boolean;
  onSelect: () => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  isSelected,
  onSelect
}) => {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div
      onClick={onSelect}
      className={cn(
        "flex items-center space-x-3 p-3 rounded-xl cursor-pointer transition-all duration-200 hover:bg-accent/50",
        isSelected && "bg-accent/80 shadow-sm"
      )}
    >
      <Avatar className="h-12 w-12 ring-2 ring-background">
        <AvatarImage src={message.userAvatar} alt={message.userName} />
        <AvatarFallback className="bg-blue-500 text-white text-sm">
          {getInitials(message.userName)}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-foreground truncate">
            {message.userName}
          </h3>
          <span className="text-xs text-muted-foreground">
            {message.timestamp}
          </span>
        </div>
        <p className={cn(
          "text-sm truncate mt-1",
          message.isRead ? "text-muted-foreground" : "text-foreground font-medium"
        )}>
          {message.lastMessage}
        </p>
        
        {isSelected && (
          <div className="mt-2">
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-3 text-xs rounded-full"
            >
              Reply
            </Button>
          </div>
        )}
      </div>
      
      {!message.isRead && (
        <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0" />
      )}
    </div>
  );
};
