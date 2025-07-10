
import React from 'react';
import { MessageItem } from './MessageItem';

interface Message {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  lastMessage: string;
  timestamp: string;
  isRead: boolean;
}

interface MessageListProps {
  messages: Message[];
  selectedMessageId: string | null;
  onMessageSelect: (messageId: string) => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  selectedMessageId,
  onMessageSelect
}) => {
  return (
    <div className="flex-1 overflow-y-auto">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <p>No messages found</p>
        </div>
      ) : (
        <div className="space-y-1 p-2">
          {messages.map((message) => (
            <MessageItem
              key={message.id}
              message={message}
              isSelected={selectedMessageId === message.id}
              onSelect={() => onMessageSelect(message.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
