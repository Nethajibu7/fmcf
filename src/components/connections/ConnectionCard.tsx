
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
          <Avatar className="w-16 h-16 mb-4">
            <AvatarImage src={connection.profileImage} alt={connection.name} />
            <AvatarFallback className="bg-blue-600 text-white text-lg font-semibold">
              {getInitials(connection.name)}
            </AvatarFallback>
          </Avatar>
          
          <h3 className="font-semibold text-lg text-gray-900 mb-1">
            {connection.name}
          </h3>
          
          <p className="text-sm text-gray-600 mb-2">
            {connection.country}
          </p>
          
          <p className="text-sm text-gray-700 mb-4 leading-relaxed">
            {connection.bio}
          </p>
          
          <Badge 
            className={`mb-4 px-3 py-1 text-xs font-medium ${getRoleBadgeColor(connection.role)}`}
          >
            {connection.role}
          </Badge>
          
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
                <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
              </svg>
            )}
            {getButtonText(connection.role)}
          </Button>
          
          <div className="flex items-center justify-between w-full pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm0 2v.01H16V6H4zm8 2a1 1 0 100 2h4a1 1 0 100-2h-4zm-8 2a1 1 0 100 2h4a1 1 0 100-2H4z" clipRule="evenodd" />
              </svg>
              <span>{connection.ventureCount} Ventures</span>
            </div>
            
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                <path d="M6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
              </svg>
              <span>{connection.connectionCount} Connections</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
