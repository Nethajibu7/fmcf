
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

interface Connection {
  id: string;
  name: string;
  country: string;
  bio: string;
  role: 'Investor' | 'Co-Founder';
  profileImage: string;
  ventureCount: number;
  connectionCount: number;
}

interface ConnectionCardProps {
  connection: Connection;
}

export const ConnectionCard: React.FC<ConnectionCardProps> = ({ connection }) => {
  const getInitials = (name: string) => {
    return name.split(' ').map(word => word.charAt(0)).join('').toUpperCase();
  };

  const getButtonText = (role: string) => {
    return role === 'Investor' ? 'Connect for opportunity' : 'View Profile';
  };

  const getButtonVariant = (role: string) => {
    return role === 'Investor' ? 'default' : 'secondary';
  };

  const getRoleBadgeColor = (role: string) => {
    return role === 'Investor' ? 'bg-gray-900 text-white' : 'bg-purple-600 text-white';
  };

  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200 bg-white">
  <CardContent className="p-6">
    <div className="flex gap-4 items-start">
      {/* Left Section: Avatar and Role */}
      <div className="flex flex-col items-center min-w-[100px]">
        <Avatar className="w-16 h-16 mb-3">
          <AvatarImage src={connection.profileImage} alt={connection.name} />
          <AvatarFallback className="bg-blue-600 text-white text-lg font-semibold">
            {getInitials(connection.name)}
          </AvatarFallback>
        </Avatar>
        <Badge className={`px-3 py-1 text-xs font-medium ${getRoleBadgeColor(connection.role)}`}>
          {connection.role}
        </Badge>
      </div>

      {/* Right Section: Info */}
      <div className="flex-1">
        <h3 className="font-semibold text-lg text-gray-900">
          {connection.name}
        </h3>
        <p className="text-sm text-gray-600 mb-1">
          {connection.country}
        </p>
        <p className="text-sm text-gray-700 leading-relaxed mb-4">
          {connection.bio}
        </p>

        {/* Full-width Button */}
        <Button
          className={`w-full mb-4 ${connection.role === 'Co-Founder' ? 'bg-purple-600 hover:bg-purple-700' : ''}`}
          variant={getButtonVariant(connection.role)}
        >
          {connection.role === 'Co-Founder' && (
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
          )}
          {connection.role === 'Investor' && (
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385..." clipRule="evenodd" />
            </svg>
          )}
          {getButtonText(connection.role)}
        </Button>

        {/* Bottom Row: Ventures (left) | Connections (right) */}
        <div className="flex justify-between items-center border-t border-gray-100 pt-4 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0..." clipRule="evenodd" />
            </svg>
            <span>{connection.ventureCount} Ventures</span>
          </div>
          <div className="flex items-center space-x-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13 6a3 3 0 11-6 0..." />
            </svg>
            <span>{connection.connectionCount} Connections</span>
          </div>
        </div>
      </div>
    </div>
  </CardContent>
</Card>

  );
};
