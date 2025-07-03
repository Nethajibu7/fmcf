
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle, Heart, Reply } from 'lucide-react';

export const MessageCard: React.FC = () => {
  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-green-100 text-green-700 font-semibold">
              JS
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="font-semibold text-gray-900">John Stuart</h3>
              <span className="text-sm text-gray-500">2 hours ago</span>
            </div>
            <p className="text-gray-800 text-sm leading-relaxed mb-4">
              What is the meaning of life? Perhaps it's a question that surfaces when hard 
              lessons are learned the hard way. Like building a beautifully designed app, 
              packed with features, only to realize after 18 months of development and 
              $200K in funding that no one really needed it. The market was never 
              validated, and in the end, only 500 users signed up—because people were 
              already content with the existing solutions.
            </p>
            <p className="text-gray-800 text-sm leading-relaxed mb-4">
              It's a painful realization that effort alone doesn't guarantee impact. Every 
              line of code, every design detail, and every sleepless night poured into the 
              product felt meaningful—until the silence after launch. The truth was sobering: 
              without truly understanding the user's pain points...
            </p>
            <button className="text-blue-600 text-sm hover:underline mb-4">View More</button>
            
            <div className="flex items-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <Heart className="h-4 w-4" />
                <span>132 Hugs</span>
              </div>
              <div className="flex items-center space-x-1">
                <MessageCircle className="h-4 w-4" />
                <span>8 Comments</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 mt-4">
              <button className="flex items-center space-x-2 px-4 py-2 bg-pink-50 text-pink-600 rounded-lg hover:bg-pink-100 transition-colors">
                <Heart className="h-4 w-4" />
                <span>Send Hug</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                <Reply className="h-4 w-4" />
                <span>Comment</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                <span>Connect</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">
                <span>Revive This Idea</span>
              </button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
