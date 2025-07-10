
import React from 'react';
import { MessagingInterface } from '@/components/messaging/MessagingInterface';

const Messages: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto h-screen">
        <MessagingInterface />
      </div>
    </div>
  );
};

export default Messages;
