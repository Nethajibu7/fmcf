
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Heart, MessageCircle, UserPlus, Lightbulb } from 'lucide-react';

export const InvestorPostCard: React.FC = () => {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4 mb-4">
          <Avatar className="w-12 h-12">
            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold">
              JS
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">John Stuartt</h3>
            <p className="text-sm text-gray-500">2 hours ago</p>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-gray-700 leading-relaxed">
            What is the meaning of life? Perhaps it's a question that surfaces when hard 
            lessons are learned the hard way. Like building a beautifully designed app, 
            packed with features, only to realize after 18 months of development and 
            $200K in funding that no one really needed it. The market was never 
            validated, and in the end, only 500 users signed up—because people were 
            already content with the existing solutions.
          </p>
          <p className="text-gray-700 leading-relaxed mt-4">
            It's a painful realization that effort alone doesn't guarantee impact. Every 
            line of code, every design detail, and every sleepless night poured into the 
            product felt meaningful—until the silence after launch. The truth was 
            sobering: without truly understanding the user's pain points...........
          </p>
          <Button variant="link" className="p-0 h-auto text-blue-600 font-normal mt-2">
            View More
          </Button>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <Heart className="h-4 w-4" />
              <span>132 Hugs</span>
            </div>
            <div className="flex items-center space-x-1">
              <MessageCircle className="h-4 w-4" />
              <span>8 Comments</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" className="flex items-center space-x-2 text-red-600 border-red-200 hover:bg-red-50">
            <Heart className="h-4 w-4" />
            <span>Send Hug</span>
          </Button>
          <Button variant="outline" size="sm" className="flex items-center space-x-2">
            <MessageCircle className="h-4 w-4" />
            <span>Comment</span>
          </Button>
          <Button variant="outline" size="sm" className="flex items-center space-x-2 text-blue-600 border-blue-200 hover:bg-blue-50">
            <UserPlus className="h-4 w-4" />
            <span>Connect</span>
          </Button>
          <Button variant="outline" size="sm" className="flex items-center space-x-2 text-green-600 border-green-200 hover:bg-green-50">
            <Lightbulb className="h-4 w-4" />
            <span>Revive This Idea</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
