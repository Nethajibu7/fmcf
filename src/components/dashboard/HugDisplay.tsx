
import React from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

interface HugDisplayProps {
  hugCount: number;
  huggedByUsers: Array<{
    user_id: string;
    userName: string;
    avatar_url?: string;
  }>;
}

export const HugDisplay: React.FC<HugDisplayProps> = ({ hugCount, huggedByUsers }) => {
  if (hugCount === 0) return null;

  // Show first 3 users (prioritize those with profile pictures)
  const usersWithProfilePics = huggedByUsers.filter(user => user.avatar_url);
  const usersWithoutProfilePics = huggedByUsers.filter(user => !user.avatar_url);
  
  // Display users with profile pics first, then those without
  const displayUsers = [...usersWithProfilePics, ...usersWithoutProfilePics].slice(0, 3);
  const remainingCount = Math.max(0, hugCount - 3);

  return (
    <div className="flex items-center space-x-2 mb-3">
      <div className="flex -space-x-2 overflow-hidden">
        {displayUsers.map((user, index) => (
          <Avatar 
            key={user.user_id} 
            className="h-6 w-6 border-2 border-white ring-2 ring-pink-200/50 transition-all duration-300 hover:scale-110 hover:ring-pink-300/70 hover:shadow-lg"
          >
            {user.avatar_url && (
              <AvatarImage 
                src={user.avatar_url} 
                alt={`${user.userName}'s profile`}
                className="object-cover"
              />
            )}
            <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-600 text-white text-xs">
              {user.userName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        ))}
        {remainingCount > 0 && (
          <div className="h-6 w-6 rounded-full bg-gradient-to-r from-pink-100 to-red-100 border-2 border-white ring-2 ring-pink-200/50 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg hover:ring-pink-300/70">
            <span className="text-xs text-pink-600 font-semibold">+{remainingCount}</span>
          </div>
        )}
      </div>
      <span className="text-sm text-gray-600 font-medium">
        {hugCount === 1 ? '1 hug' : `${hugCount} hugs`}
      </span>
    </div>
  );
};
