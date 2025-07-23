import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { MessageCircle, X } from 'lucide-react';

interface MinimizedChatWindowProps {
  recipientName: string;
  recipientAvatar?: string;
  onMaximize: () => void;
  onClose: () => void;
  unreadCount?: number;
}

export const MinimizedChatWindow: React.FC<MinimizedChatWindowProps> = ({
  recipientName,
  recipientAvatar,
  onMaximize,
  onClose,
  unreadCount = 0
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
    <div className="fixed bottom-0 z-50 animate-slide-in-right" style={{ right: '17rem' }}>
      <Card className="bg-white shadow-xl border-0 rounded-t-lg rounded-b-none overflow-hidden">
        <div className="flex items-center justify-between p-3 bg-blue-600 text-white cursor-pointer" onClick={onMaximize}>
          <div className="flex items-center space-x-2">
            <Avatar className="w-6 h-6">
              <AvatarImage src={recipientAvatar} />
              <AvatarFallback className="bg-blue-400 text-white text-xs">
                {getInitials(recipientName)}
              </AvatarFallback>
            </Avatar>
            <span className="font-medium text-sm">{recipientName}</span>
            {unreadCount > 0 && (
              <div className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-1">
            <MessageCircle className="h-4 w-4" />
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="h-6 w-6 p-0 hover:bg-blue-500 text-white"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};