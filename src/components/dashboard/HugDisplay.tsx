
import React from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface HugDisplayProps {
  hugCount: number;
  huggedByUsers: Array<{
    user_id: string;
    userName: string;
  }>;
}

export const HugDisplay: React.FC<HugDisplayProps> = ({ hugCount, huggedByUsers }) => {
  if (hugCount === 0) return null;

  return (
    <div className="flex items-center space-x-2 mb-3">
      <div className="flex -space-x-2 overflow-hidden">
        {huggedByUsers.slice(0, 5).map((user, index) => (
          <Avatar key={user.user_id} className="h-6 w-6 border-2 border-white ring-1 ring-pink-200">
            <AvatarFallback className="bg-gradient-to-r from-pink-400 to-red-400 text-white text-xs">
              {user.userName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        ))}
        {hugCount > 5 && (
          <div className="h-6 w-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
            <span className="text-xs text-gray-600 font-medium">+{hugCount - 5}</span>
          </div>
        )}
      </div>
      <span className="text-sm text-gray-600 font-medium">
        {hugCount === 1 ? '1 hug' : `${hugCount} hugs`}
      </span>
    </div>
  );
};
