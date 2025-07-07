
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { UserPlus, Check, Clock } from 'lucide-react';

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

interface ConnectionCardProps {
  connection: Connection;
  onConnect: (userId: string) => void;
}

export const ConnectionCard: React.FC<ConnectionCardProps> = ({ connection, onConnect }) => {
  const getInitials = (name: string) => {
    return name.split(' ').map(word => word.charAt(0)).join('').toUpperCase();
  };

  const getButtonContent = () => {
    switch (connection.connectionStatus) {
      case 'pending':
        return (
          <>
            <Clock className="w-4 h-4" />
            Request Sent
          </>
        );
      case 'accepted':
        return (
          <>
            <Check className="w-4 h-4" />
            Connected
          </>
        );
      case 'rejected':
        return (
          <>
            <UserPlus className="w-4 h-4" />
            Connect Again
          </>
        );
      default:
        return (
          <>
            <UserPlus className="w-4 h-4" />
            Connect for opportunity
          </>
        );
    }
  };

  const getButtonClassName = () => {
    const baseClasses = "w-full flex items-center justify-center gap-2 px-4 py-2 rounded-full font-medium transition-all border";
    
    switch (connection.connectionStatus) {
      case 'pending':
        return `${baseClasses} text-gray-600 bg-gray-100 border-gray-300 cursor-not-allowed`;
      case 'accepted':
        return `${baseClasses} text-green-700 bg-green-100 border-green-300 cursor-default`;
      case 'rejected':
        return `${baseClasses} text-orange-700 bg-orange-100 border-orange-300 hover:bg-orange-200`;
      default:
        return `${baseClasses} text-white bg-gradient-to-r from-black to-purple-800 hover:from-gray-800 hover:to-purple-700 border-black`;
    }
  };

  const isButtonDisabled = connection.connectionStatus === 'pending' || connection.connectionStatus === 'accepted';

  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200 bg-white">
      <CardContent className="p-7">
        <div className="flex gap-4 items-start">
          {/* Left: Avatar + Role */}
          <div className="flex flex-col items-center min-w-[100px]">
            <Avatar className="w-17 h-17 mb-3">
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

            {/* Connect Button */}
            <button
              className={getButtonClassName()}
              onClick={() => !isButtonDisabled && onConnect(connection.userId)}
              disabled={isButtonDisabled}
            >
              {getButtonContent()}
            </button>

            {/* Bottom Stats */}
            <div className="flex justify-between items-center pt-4 text-sm text-gray-700">
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm0 2h12v8H4V6z" clipRule="evenodd" />
                </svg>
                <span>{connection.ventureCount} Ventures</span>
              </div>
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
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
