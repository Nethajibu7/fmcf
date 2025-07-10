
import React, { useState } from 'react';
import { MessageHeader } from './MessageHeader';
import { MessageSearch } from './MessageSearch';
import { MessageList } from './MessageList';
import { UserSelectionModal } from './UserSelectionModal';

interface Message {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  lastMessage: string;
  timestamp: string;
  isRead: boolean;
}

interface User {
  id: string;
  name: string;
  avatar: string;
}

// Mock data for demonstration
const mockMessages: Message[] = [
  {
    id: '1',
    userId: 'user1',
    userName: 'Jay Vaughn',
    userAvatar: '/lovable-uploads/aa71cf17-8502-49fe-874e-e92b13f2eb4e.png',
    lastMessage: 'Haha oh man 🔥',
    timestamp: '12m',
    isRead: false
  },
  {
    id: '2',
    userId: 'user2',
    userName: 'Jay Vaughn',
    userAvatar: '/lovable-uploads/aa71cf17-8502-49fe-874e-e92b13f2eb4e.png',
    lastMessage: 'woohoooo',
    timestamp: '24m',
    isRead: true
  },
  {
    id: '3',
    userId: 'user3',
    userName: 'Jay Vaughn',
    userAvatar: '/lovable-uploads/aa71cf17-8502-49fe-874e-e92b13f2eb4e.png',
    lastMessage: 'Haha that\'s amazing',
    timestamp: '1h',
    isRead: true
  },
  {
    id: '4',
    userId: 'user4',
    userName: 'Jay Vaughn',
    userAvatar: '/lovable-uploads/aa71cf17-8502-49fe-874e-e92b13f2eb4e.png',
    lastMessage: 'omg, this is amazing',
    timestamp: '5h',
    isRead: true
  }
];

const mockUsers: User[] = [
  { id: 'user1', name: 'Sarah Johnson', avatar: '/lovable-uploads/aa71cf17-8502-49fe-874e-e92b13f2eb4e.png' },
  { id: 'user2', name: 'Mike Chen', avatar: '/lovable-uploads/aa71cf17-8502-49fe-874e-e92b13f2eb4e.png' },
  { id: 'user3', name: 'Emily Davis', avatar: '/lovable-uploads/aa71cf17-8502-49fe-874e-e92b13f2eb4e.png' },
  { id: 'user4', name: 'Alex Rivera', avatar: '/lovable-uploads/aa71cf17-8502-49fe-874e-e92b13f2eb4e.png' }
];

export const MessagingInterface: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  const filteredMessages = mockMessages.filter(message =>
    message.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    message.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleMessageSelect = (messageId: string) => {
    setSelectedMessageId(messageId);
  };

  const handleNewMessage = () => {
    setIsUserModalOpen(true);
  };

  const handleUserSelect = (userId: string) => {
    console.log('Selected user:', userId);
    setIsUserModalOpen(false);
    // Here you would typically navigate to chat with selected user
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <MessageHeader onNewMessage={handleNewMessage} />
      <MessageSearch 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <MessageList
        messages={filteredMessages}
        selectedMessageId={selectedMessageId}
        onMessageSelect={handleMessageSelect}
      />
      
      <UserSelectionModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        users={mockUsers}
        onUserSelect={handleUserSelect}
      />
    </div>
  );
};
