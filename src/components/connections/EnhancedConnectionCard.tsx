
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Users, Briefcase, User } from 'lucide-react';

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

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getButtonText = () => {
    switch (connection.connectionStatus) {
      case 'pending':
        return 'Request Sent';
      case 'accepted':
        return 'View Profile';
      case 'rejected':
        return 'Request Declined';
      default:
        return connection.role === 'Investor' ? 'Connect for opportunity' : 'View Profile';
    }
  };

  const getButtonStyles = () => {
    if (connection.connectionStatus === 'pending') {
      return 'bg-gray-100 text-gray-600 cursor-not-allowed border-gray-300';
    }
    if (connection.connectionStatus === 'rejected') {
      return 'bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300';
    }
    if (connection.connectionStatus === 'accepted' || connection.role === 'Co-Founder') {
      return 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600';
    }
    return 'bg-gray-900 hover:bg-gray-800 text-white border-gray-900';
  };

  const handleButtonClick = () => {
    if (connection.connectionStatus === 'accepted') {
      navigate(`/profile/${connection.userId}`);
    } else if (connection.connectionStatus === 'none') {
      onConnect(connection.userId);
    }
  };

  const isButtonDisabled = connection.connectionStatus === 'pending' || connection.connectionStatus === 'rejected';

  const showProfileIcon = connection.connectionStatus === 'accepted' || connection.role === 'Co-Founder';

  return (
    <Card className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border-0 group h-full">
      <CardContent className="p-8">
        <div className="flex flex-col items-center text-center space-y-6 h-full">
          {/* Avatar with Role Badge */}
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
            {/* Role Badge positioned below avatar */}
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

          {/* Name and Location */}
          <div className="space-y-1">
            <h3 className="font-bold text-xl text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
              {connection.name}
            </h3>
            <p className="text-sm font-medium text-gray-500">{connection.country}</p>
          </div>

          {/* Bio */}
          <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 flex-1">
            {connection.bio}
          </p>

          {/* Action Button */}
          <Button
            onClick={handleButtonClick}
            disabled={isButtonDisabled}
            className={`w-full h-12 rounded-xl font-semibold text-sm transition-all duration-200 ${getButtonStyles()} flex items-center justify-center gap-2`}
          >
            {showProfileIcon && <User className="h-4 w-4" />}
            {getButtonText()}
          </Button>

          {/* Stats Footer */}
          <div className="flex items-center justify-center space-x-8 pt-4 border-t border-gray-100 w-full">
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
        </div>
      </CardContent>
    </Card>
  );
};
