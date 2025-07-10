
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Users, Briefcase, User, Loader2 } from 'lucide-react';

interface Connection {
  id: string;
  name: string;
  country: string;
  bio: string;
  role: 'Investor' | 'Co-Founder';
  profileImage: string;
  ventureCount: number;
  connectionCount: number;
  userId: string;
  isConnected: boolean;
  connectionStatus: 'none' | 'pending' | 'accepted' | 'rejected';
}

interface EnhancedConnectionCardProps {
  connection: Connection;
  onConnect: (connectionId: string) => void;
  onViewProfile?: (connectionId: string) => void;
}

export const EnhancedConnectionCard: React.FC<EnhancedConnectionCardProps> = ({
  connection,
  onConnect,
  onViewProfile
}) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getButtonText = () => {
    if (isLoading) return 'Connecting...';
    
    switch (connection.connectionStatus) {
      case 'pending':
        return 'Request Sent';
      case 'accepted':
        return 'View Profile';
      case 'rejected':
        return 'Request Declined';
      default:
        return connection.role === 'Investor' ? 'Connect for opportunity' : 'Connect for opportunity';
    }
  };

  const getButtonStyles = () => {
    if (isLoading) {
      return 'bg-gradient-to-r from-[#6634F2] to-[#1FDDEE] text-white animate-pulse';
    }
    
    if (connection.connectionStatus === 'pending') {
      return 'bg-gray-100 text-gray-600 cursor-not-allowed border-gray-300';
    }
    if (connection.connectionStatus === 'rejected') {
      return 'bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300';
    }
    if (connection.connectionStatus === 'accepted') {
      return 'bg-[#6634F2] hover:bg-opacity-90 text-white border-[#6634F2]';
    }
    return 'bg-black hover:shadow-md text-white border-black';
  };

  const handleButtonClick = async () => {
    if (connection.connectionStatus === 'accepted') {
      navigate(`/profile/${connection.userId}`);
    } else if (connection.connectionStatus === 'none') {
      setIsLoading(true);
      try {
        await onConnect(connection.userId);
      } finally {
        // Add a slight delay to show the loading state
        setTimeout(() => {
          setIsLoading(false);
        }, 1000);
      }
    }
  };

  const isButtonDisabled = connection.connectionStatus === 'pending' || connection.connectionStatus === 'rejected' || isLoading;

  const showProfileIcon = connection.connectionStatus === 'accepted';

  return (
    <Card className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border-0 group h-full">
      <CardContent className="p-8 h-full flex flex-col justify-between">
        {/* Top Section - Profile + Info */}
        <div className="flex flex-col md:flex-row items-start md:items-center md:justify-between gap-6 w-full">
          {/* Left - Avatar + Role */}
          <div className="flex flex-col items-center">
            <div className="relative">
              <Avatar className="w-20 h-20 ring-4 ring-gray-50 group-hover:ring-gray-100 transition-all duration-300">
                <AvatarImage 
                  src={connection.profileImage} 
                  alt={connection.name}
                  className="object-cover"
                />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-lg">
                  {getInitials(connection.name)}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="mt-3">
              <Badge 
                variant="secondary" 
                className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  connection.role === 'Investor' 
                    ? 'bg-green-50 text-green-700 border-green-200' 
                    : 'bg-blue-50 text-blue-700 border-blue-200'
                }`}
              >
                {connection.role}
              </Badge>
            </div>
          </div>

          {/* Right - Name, Country, Bio */}
          <div className="text-left flex-1 space-y-1">
            <h3 className="font-bold text-xl text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
              {connection.name}
            </h3>
            <p className="text-sm font-medium text-gray-500">{connection.country}</p>
            <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
              {connection.bio}
            </p>
          </div>
        </div>

        {/* Middle Section - Button */}
        <div className="mt-6">
            <Button
            onClick={handleButtonClick}
            disabled={isButtonDisabled}
            className={`w-full h-12 rounded-xl font-semibold text-sm text-white transition-all duration-200 
                        bg-gradient-to-r from-[#6634F2] to-[#1FDDEE] 
                        flex items-center justify-center gap-2 relative overflow-hidden disabled:opacity-60`}
          >
            {isLoading && (
              <Loader2 className="h-4 w-4 animate-spin absolute left-3 text-white" />
            )}
            {!isLoading && showProfileIcon && (
              <User className="h-4 w-4 text-white" />
            )}
            <span className="z-10">{getButtonText()}</span>
            {isLoading && (
              <Loader2 className="h-4 w-4 animate-spin absolute right-3 text-white" />
            )}
          </Button>
        </div>

        {/* Bottom Section - Stats */}
        <div className="flex items-center justify-center space-x-8 pt-6 border-t border-gray-100 mt-6">
          <div className="flex items-center space-x-2 text-gray-600">
            <Briefcase className="h-4 w-4" />
            <span className="text-sm font-medium">{connection.ventureCount}</span>
            <span className="text-xs text-gray-500">Ventures</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Users className="h-4 w-4" />
            <span className="text-sm font-medium">{connection.connectionCount}</span>
            <span className="text-xs text-gray-500">Connections</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
