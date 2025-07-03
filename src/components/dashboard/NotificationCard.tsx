
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Bell } from 'lucide-react';

export const NotificationCard: React.FC = () => {
  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Bell className="h-5 w-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">New Connection Request</h3>
            <p className="text-gray-600 text-sm mb-3">
              Sarah Johnson wants to connect with you. She's looking for a technical co-founder for her fintech startup.
            </p>
            <div className="flex space-x-2">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors">
                Accept
              </button>
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                Decline
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-500">2h ago</div>
        </div>
      </CardContent>
    </Card>
  );
};
