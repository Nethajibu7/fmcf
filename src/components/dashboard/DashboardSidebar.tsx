
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Users, MessageCircle, CreditCard, Settings } from 'lucide-react';

interface UserProfile {
  full_name: string;
  role?: string;
}

export const DashboardSidebar: React.FC = () => {
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('onboarding_data')
          .select('full_name, role')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching user profile:', error);
          return;
        }

        if (data) {
          setUserProfile(data);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [user]);

  // Get user initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = userProfile?.full_name || 'User';
  const displayRole = userProfile?.role || 'Member';
  const initials = getInitials(displayName);

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">FMC</span>
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-900">FindMyCoFounder</h1>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 p-6">
        <nav className="space-y-2">
          <Button
            variant="secondary"
            className="w-full justify-start bg-blue-50 text-blue-700 hover:bg-blue-100"
          >
            <div className="w-5 h-5 bg-blue-600 rounded mr-3"></div>
            Dashboard
          </Button>
          
          <Button variant="ghost" className="w-full justify-start text-gray-700 hover:bg-gray-50">
            <Users className="w-5 h-5 mr-3" />
            Ventures
          </Button>
          
          <Button variant="ghost" className="w-full justify-start text-gray-700 hover:bg-gray-50">
            <MessageCircle className="w-5 h-5 mr-3" />
            Connections
          </Button>
          
          <Button variant="ghost" className="w-full justify-start text-gray-700 hover:bg-gray-50">
            <CreditCard className="w-5 h-5 mr-3" />
            Subscription
          </Button>
        </nav>

        {/* Progress Section */}
        <div className="mt-8 p-4 border border-gray-200 rounded-lg">
          <div className="text-center mb-4">
            <div className="text-lg font-semibold">Connected Founder 0/3</div>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Ventures Matched</span>
                <span>0/25</span>
              </div>
              <Progress value={0} className="h-2" />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3 text-center">
            Upgrade your plan for more founders/ventures
          </p>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-6 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white font-medium text-sm">{initials}</span>
          </div>
          <div className="flex-1">
            <p className="font-medium text-gray-900">{displayName}</p>
            <p className="text-sm text-gray-500">{displayRole}</p>
          </div>
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
