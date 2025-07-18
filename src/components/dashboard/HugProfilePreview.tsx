import React from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface HuggedUser {
  user_id: string;
  userName: string;
}

interface HugProfilePreviewProps {
  huggedUsers: HuggedUser[];
  className?: string;
}

export const HugProfilePreview: React.FC<HugProfilePreviewProps> = ({ 
  huggedUsers, 
  className = "" 
}) => {
  if (!huggedUsers || huggedUsers.length === 0) {
    return null;
  }

  const displayUsers = huggedUsers.slice(0, 3);
  const remainingCount = huggedUsers.length - 3;

  return (
    <div className={`flex items-center space-x-1 mb-2 ${className}`}>
      <div className="flex -space-x-2">
        {displayUsers.map((user, index) => (
          <Avatar 
            key={user.user_id} 
            className="h-6 w-6 border-2 border-white ring-2 ring-pink-100 hover:scale-110 transition-transform cursor-pointer"
            style={{ zIndex: displayUsers.length - index }}
          >
            <AvatarFallback className="bg-gradient-to-r from-pink-400 to-purple-500 text-white text-xs">
              {user.userName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        ))}
      </div>
      {huggedUsers.length > 0 && (
        <span className="text-xs text-gray-600 ml-2">
          {huggedUsers.length === 1 
            ? `${displayUsers[0].userName} hugged this` 
            : huggedUsers.length <= 3
            ? `${huggedUsers.length} hugs`
            : `${displayUsers.length}+ hugs`
          }
          {remainingCount > 0 && (
            <span className="font-medium text-pink-600"> +{remainingCount} more</span>
          )}
        </span>
      )}
    </div>
  );
};