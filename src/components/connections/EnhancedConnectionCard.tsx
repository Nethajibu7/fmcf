
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMultiRoleAuth } from '@/hooks/useMultiRoleAuth';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Users, Briefcase, Handshake, Clock, User, Loader2 } from 'lucide-react';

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
  const { currentRole } = useMultiRoleAuth();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [realConnectionCount, setRealConnectionCount] = useState(connection.connectionCount);
  const [userRole, setUserRole] = useState<string>('');

  // Fetch real connection count
  React.useEffect(() => {
    const fetchConnectionCount = async () => {
      try {
        const { data, error } = await supabase
          .from('connections')
          .select('id', { count: 'exact' })
          .or(`requester_id.eq.${connection.userId},recipient_id.eq.${connection.userId}`)
          .eq('status', 'accepted');

        if (!error && data) {
          setRealConnectionCount(data.length);
        }
      } catch (error) {
        console.error('Error fetching connection count:', error);
      }
    };

    fetchConnectionCount();
  }, [connection.userId]);

  // Fetch user role
  React.useEffect(() => {
    const fetchUserRole = async () => {
      if (!connection.userId) return;

      try {
        // Check if user is a founder
        const { data: founderData } = await supabase
          .from('founders')
          .select('id')
          .eq('user_id', connection.userId)
          .single();

        if (founderData) {
          setUserRole('Founder');
          return;
        }

        // Check if user is a cofounder
        const { data: cofounderData } = await supabase
          .from('cofounders')
          .select('id')
          .eq('user_id', connection.userId)
          .single();

        if (cofounderData) {
          setUserRole('Co-Founder');
          return;
        }

        // Check if user is an investor
        const { data: investorData } = await supabase
          .from('investors')
          .select('id')
          .eq('user_id', connection.userId)
          .single();

        if (investorData) {
          setUserRole('Investor');
          return;
        }

        setUserRole('User');
      } catch (error) {
        console.error('Error fetching user role:', error);
        setUserRole('User');
      }
    };

    fetchUserRole();
  }, [connection.userId]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getButtonConfig = () => {
    if (isLoading) {
      return {
        text: 'Connecting...',
        icon: Loader2,
        className: 'bg-gradient-to-r from-[#6634F2] to-[#1FDDEE] text-white',
        iconClassName: 'animate-spin'
      };
    }
    
    switch (connection.connectionStatus) {
      case 'pending':
        return {
          text: 'Request Pending',
          icon: Clock,
          className: 'bg-gradient-to-r from-[#6634F2] to-[#1FDDEE] text-white hover:shadow-lg hover:scale-105',
          iconClassName: ''
        };
      case 'accepted':
        return {
          text: 'View Profile',
          icon: User,
          className: 'bg-[#6634F2] text-white hover:bg-[#5528D4] hover:shadow-lg hover:scale-105',
          iconClassName: ''
        };
      case 'rejected':
        return {
          text: 'Request Declined',
          icon: Clock,
          className: 'bg-gray-100 text-gray-500 cursor-not-allowed',
          iconClassName: ''
        };
      default:
        return {
          text: 'Connect for Opportunity',
          icon: Handshake,
          className: 'bg-[#1C1C1C] text-white hover:bg-black hover:shadow-lg hover:scale-105',
          iconClassName: ''
        };
    }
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

  const buttonConfig = getButtonConfig();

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
                className={`px-4 py-2 text-sm font-medium rounded-full capitalize shadow-sm transition-all duration-200 ${
                  userRole?.toLowerCase() === 'investor' 
                    ? 'bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700 border border-amber-200 hover:shadow-amber-100' 
                    : userRole?.toLowerCase() === 'founder'
                    ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border border-blue-200 hover:shadow-blue-100'
                    : userRole?.toLowerCase() === 'co-founder' || userRole?.toLowerCase() === 'cofounder'
                    ? 'bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700 border border-emerald-200 hover:shadow-emerald-100'
                    : 'bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 border border-purple-200 hover:shadow-purple-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  {userRole?.toLowerCase() === 'investor' && '💰'}
                  {userRole?.toLowerCase() === 'founder' && '🚀'}
                  {(userRole?.toLowerCase() === 'co-founder' || userRole?.toLowerCase() === 'cofounder') && '🤝'}
                  {userRole || 'User'}
                </span>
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
            className={`w-full h-12 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-3 ${buttonConfig.className}`}
          >
            <buttonConfig.icon className={`h-4 w-4 ${buttonConfig.iconClassName}`} />
            <span>{buttonConfig.text}</span>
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
            <span className="text-sm font-medium">{realConnectionCount}</span>
            <span className="text-xs text-gray-500">Connections</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
