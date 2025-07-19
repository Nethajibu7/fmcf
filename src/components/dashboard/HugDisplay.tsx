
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
        {huggedByUsers.slice(0, 3).map((user, index) => (
          <Avatar key={user.user_id} className="h-6 w-6 border-2 border-white ring-1 ring-pink-200 transition-transform duration-200 hover:scale-110">
            <AvatarFallback className="bg-gradient-to-r from-pink-400 to-red-400 text-white text-xs">
              {user.userName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        ))}
        {hugCount > 3 && (
          <div className="h-6 w-6 rounded-full bg-gradient-to-r from-pink-100 to-red-100 border-2 border-white flex items-center justify-center transition-all duration-200 hover:scale-105">
            <span className="text-xs text-pink-600 font-semibold">+{hugCount - 3}</span>
          </div>
        )}
      </div>
      <span className="text-sm text-gray-600 font-medium">
        {hugCount === 1 ? '1 hug' : `${hugCount} hugs`}
      </span>
    </div>
  );
};
