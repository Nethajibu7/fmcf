
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Heart, MessageCircle, Send, MoreHorizontal } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
  id: string;
  author: string;
  initials: string;
  content: string;
  timeAgo: string;
  hugs: number;
  comments: number;
  isExpanded?: boolean;
}

const sampleMessages: Message[] = [
  {
    id: '1',
    author: 'John Stuart',
    initials: 'JS',
    content: `What is the meaning of life? Perhaps it's a question that surfaces when hard lessons are learned the hard way. Like building a beautifully designed app, packed with features, only to realize after 18 months of development and $200K in funding that no one really needed it. The market was never validated, and in the end, only 500 users signed up—because people were already content with the existing solutions.

It's a painful realization that effort alone doesn't guarantee impact. Every line of code, every design detail, and every sleepless night poured into the product felt meaningful—until the silence after launch. The truth was sobering: without truly understanding the user's pain points...`,
    timeAgo: '2 hours ago',
    hugs: 132,
    comments: 8
  },
  {
    id: '2',
    author: 'Mike Chen',
    initials: 'MC',
    content: `Just closed our biggest deal yet - $50K ARR client! Team morale is through the roof and we're finally seeing the product-market fit we've been working towards. Looking for a growth-focused co-founder to help scale our sales team.`,
    timeAgo: '4 hours ago',
    hugs: 89,
    comments: 12
  }
];

export const EnhancedMessageCard: React.FC = () => {
  const [newMessage, setNewMessage] = useState('');
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null);

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      console.log('Sending message:', newMessage);
      setNewMessage('');
    }
  };

  const toggleExpanded = (messageId: string) => {
    setExpandedMessage(expandedMessage === messageId ? null : messageId);
  };

  return (
    <Card className="border-0 shadow-sm bg-gray-50/50 rounded-2xl h-full">
      <CardContent className="p-0 h-full flex flex-col">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-gray-100 bg-white rounded-t-2xl">
          <h3 className="font-semibold text-gray-900 text-lg">Community Feed</h3>
          <p className="text-sm text-gray-500 mt-1">Latest updates from founders</p>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {sampleMessages.map((message) => (
              <div key={message.id} className="flex space-x-3">
                <Avatar className="h-10 w-10 flex-shrink-0 mt-1">
                  <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold text-sm">
                    {message.initials}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  {/* Message Header */}
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="font-semibold text-gray-900 text-sm">{message.author}</span>
                    <span className="text-xs text-gray-500">{message.timeAgo}</span>
                  </div>
                  
                  {/* Message Bubble */}
                  <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-800 leading-relaxed">
                      {expandedMessage === message.id || message.content.length <= 200 
                        ? message.content 
                        : `${message.content.substring(0, 200)}...`
                      }
                    </p>
                    
                    {message.content.length > 200 && (
                      <button 
                        onClick={() => toggleExpanded(message.id)}
                        className="text-blue-600 text-sm hover:underline mt-2 font-medium"
                      >
                        {expandedMessage === message.id ? 'Show Less' : 'View More'}
                      </button>
                    )}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center space-x-4 mt-3">
                    <div className="flex items-center space-x-1 text-gray-500">
                      <Heart className="h-4 w-4" />
                      <span className="text-sm">{message.hugs}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-gray-500">
                      <MessageCircle className="h-4 w-4" />
                      <span className="text-sm">{message.comments}</span>
                    </div>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="text-pink-600 hover:text-pink-700 hover:bg-pink-50 rounded-full px-3 py-1 h-auto"
                    >
                      <Heart className="h-3 w-3 mr-1" />
                      Hug
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="p-4 bg-white border-t border-gray-100 rounded-b-2xl">
          <div className="flex items-center space-x-3">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-500 text-white font-semibold text-xs">
                YU
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 flex items-center space-x-2">
              <Input
                placeholder="Share your thoughts..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="rounded-full border-gray-200 bg-gray-50 focus:bg-white transition-colors"
              />
              <Button 
                size="sm" 
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                className="rounded-full bg-blue-600 hover:bg-blue-700 px-3 py-2 h-auto"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
