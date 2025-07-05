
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
    <div className="flex flex-col items-center text-center">
      
      {/* 1. Avatar + Name + Country + Bio */}
      <div className="mb-3">
        <Avatar className="w-16 h-16 mx-auto mb-3">
          <AvatarImage src={connection.profileImage} alt={connection.name} />
          <AvatarFallback className="bg-blue-600 text-white text-lg font-semibold">
            {getInitials(connection.name)}
          </AvatarFallback>
        </Avatar>
        <h3 className="font-semibold text-lg text-gray-900">{connection.name}</h3>
        <p className="text-sm text-gray-600">{connection.country}</p>
        <p className="text-sm text-gray-700 leading-relaxed mt-1 max-w-xs">
          {connection.bio}
        </p>
      </div>

      {/* 2. Role */}
      <div className="text-sm font-medium text-gray-800 mb-3">
        {connection.role}
      </div>

      {/* 3. Full-width Button */}
      <div className="w-full mb-4">
        <button
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-full font-medium text-white bg-gradient-to-r from-black to-purple-800 hover:from-gray-800 hover:to-purple-700 transition-all border border-black"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385..." clipRule="evenodd" />
          </svg>
          Connect for opportunity
        </button>
      </div>

      {/* 4. Bottom Section: Ventures & Connections */}
      <div className="flex justify-between items-center w-full text-sm text-gray-700 pt-2 border-t border-gray-100">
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
  </CardContent>
</Card>
  );
};
