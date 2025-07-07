
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, Briefcase, MapPin } from 'lucide-react';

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
        return 'Connect for opportunity';
    }
  };

  const getButtonVariant = () => {
    switch (connection.connectionStatus) {
      case 'pending':
        return 'outline';
      case 'accepted':
        return 'default';
      case 'rejected':
        return 'ghost';
      default:
        return 'default';
    }
  };

  const handleButtonClick = () => {
    if (connection.connectionStatus === 'accepted') {
      navigate(`/profile/${connection.userId}`);
    } else if (connection.connectionStatus === 'none') {
      onConnect(connection.userId);
    }
  };

  const isButtonDisabled = connection.connectionStatus === 'pending' || connection.connectionStatus === 'rejected';

  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-200 group">
      <CardContent className="p-6">
        <div className="flex flex-col items-center text-center space-y-4">
          {/* Profile Image */}
          <div className="relative">
            <Avatar className="w-16 h-16 ring-2 ring-gray-100">
              <AvatarImage 
                src={connection.profileImage} 
                alt={connection.name}
                className="object-cover"
              />
              <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold">
                {getInitials(connection.name)}
              </AvatarFallback>
            </Avatar>
            {connection.connectionStatus === 'accepted' && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            )}
          </div>

          {/* Name and Role */}
          <div>
            <h3 className="font-semibold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">
              {connection.name}
            </h3>
            <div className="flex items-center justify-center space-x-1 text-sm text-gray-600 mt-1">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                connection.role === 'Investor' 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {connection.role}
              </span>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <MapPin className="h-4 w-4" />
            <span>{connection.country}</span>
          </div>

          {/* Bio */}
          <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
            {connection.bio}
          </p>

          {/* Stats */}
          <div className="flex items-center space-x-6 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <Briefcase className="h-4 w-4" />
              <span>{connection.ventureCount} ventures</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="h-4 w-4" />
              <span>{connection.connectionCount} connections</span>
            </div>
          </div>

          {/* Action Button */}
          <Button
            onClick={handleButtonClick}
            disabled={isButtonDisabled}
            variant={getButtonVariant() as any}
            className={`w-full transition-all duration-200 ${
              connection.connectionStatus === 'accepted'
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : connection.connectionStatus === 'pending'
                ? 'border-orange-300 text-orange-600 cursor-not-allowed'
                : connection.connectionStatus === 'rejected'
                ? 'text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-md'
            }`}
          >
            {getButtonText()}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
