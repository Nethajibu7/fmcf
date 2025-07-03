
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Lightbulb } from 'lucide-react';

export const VentureCard: React.FC = () => {
  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-r from-blue-600 to-blue-700 text-white">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-blue-500 text-white font-semibold">
              MC
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="font-semibold text-white">Mike Chen</h3>
              <div className="flex items-center space-x-1">
                <Lightbulb className="h-4 w-4 text-yellow-300" />
              </div>
            </div>
            <h4 className="font-semibold text-lg mb-2">TechFlow - Project Management SaaS</h4>
            <p className="text-sm text-blue-100 mb-2">2 hours ago</p>
            <p className="text-sm text-blue-50 leading-relaxed">
              Just closed our biggest deal yet - $50K ARR client! Team morale is through 
              the roof and we're finally seeing the product-market fit we've been working 
              towards. Looking for a growth-focused co-founder to help scale our sales team.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
