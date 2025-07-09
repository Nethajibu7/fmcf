
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const NotificationCard: React.FC = () => {
  return (
    <Card className="bg-white border border-gray-100 rounded-2xl shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <div className="p-2 bg-blue-50 rounded-xl">
            <Bell className="h-5 w-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">New Connection Request</h3>
            <p className="text-gray-600 text-sm mb-4 leading-relaxed">
              Sarah Johnson wants to connect with you. She's looking for a technical co-founder for her fintech startup.
            </p>
            <div className="flex space-x-3">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                Accept
              </Button>
              <Button variant="outline" size="sm" className="border-gray-200 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg">
                Decline
              </Button>
            </div>
          </div>
          <div className="text-xs text-gray-500">2h ago</div>
        </div>
      </CardContent>
    </Card>
  );
};
