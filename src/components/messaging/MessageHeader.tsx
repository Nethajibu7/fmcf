
import React from 'react';
import { MessageCircle, Plus, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MessageHeaderProps {
  onNewMessage: () => void;
}

export const MessageHeader: React.FC<MessageHeaderProps> = ({ onNewMessage }) => {
  return (
    <div className="flex items-center justify-between p-4 border-b border-border">
      <div className="flex items-center space-x-3">
        <MessageCircle className="h-5 w-5 text-muted-foreground" />
        <h1 className="text-lg font-semibold text-foreground">Messages</h1>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </div>
      
      <Button
        onClick={onNewMessage}
        size="sm"
        className="h-8 w-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white p-0"
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
};
