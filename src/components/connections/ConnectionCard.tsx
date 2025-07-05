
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
      {/* Left: Avatar + Role */}
      <div className="flex flex-col items-center min-w-[100px]">
        <Avatar className="w-16 h-16 mb-3">
          <AvatarImage src={connection.profileImage} alt={connection.name} />
          <AvatarFallback className="bg-blue-600 text-white text-lg font-semibold">
            {getInitials(connection.name)}
          </AvatarFallback>
        </Avatar>
        <span className="text-sm font-medium text-gray-800">{connection.role}</span>
      </div>

      {/* Right: Info Section */}
      <div className="flex-1">
        <h3 className="font-semibold text-lg text-gray-900">{connection.name}</h3>
        <p className="text-sm text-gray-600">{connection.country}</p>
        <p className="text-sm text-gray-700 leading-relaxed mt-1 mb-4">
          {connection.bio}
        </p>

        {/* Full Width Button */}
        <button
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-full font-medium text-white bg-gradient-to-r from-black to-purple-800 hover:from-gray-800 hover:to-purple-700 transition-all border border-black"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385..." clipRule="evenodd" />
          </svg>
          Connect for opportunity
        </button>

        {/* Bottom Stats */}
        <div className="flex justify-between items-center pt-4 text-sm text-gray-700">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0..." clipRule="evenodd" />
            </svg>
            <span>{connection.ventureCount} Ventures</span>
          </div>
          <div className="flex items-center gap-1">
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
