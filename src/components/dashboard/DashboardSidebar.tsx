
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Users, MessageCircle, CreditCard } from 'lucide-react';
import { UserProfileDropdown } from './UserProfileDropdown';
import { useNavigate, useLocation } from 'react-router-dom';

interface UserProfile {
  full_name: string | null;
  avatar_url: string | null;
}

interface OnboardingData {
  role: string | null;
}

export const DashboardSidebar: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userRole, setUserRole] = useState<string>('Member');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;

      try {
        // Fetch from profiles table
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('full_name, avatar_url')
          .eq('id', user.id)
          .single();

        if (profileError) {
          console.error('Error fetching user profile:', profileError);
        } else if (profileData) {
          setUserProfile(profileData);
        }

        // Fetch role from onboarding_data table
        const { data: onboardingData, error: onboardingError } = await supabase
          .from('onboarding_data')
          .select('role')
          .eq('user_id', user.id)
          .single();

        if (onboardingError) {
          console.error('Error fetching user role:', onboardingError);
        } else if (onboardingData?.role) {
          setUserRole(onboardingData.role);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  // Get user initials for avatar fallback
  const getInitials = (name: string | null) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = userProfile?.full_name || user?.email || 'User';
  const initials = getInitials(userProfile?.full_name);

  const isActive = (path: string) => location.pathname === path;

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
            variant={isActive('/founder/dashboard') || isActive('/co-founder/dashboard') || isActive('/investor/dashboard') ? "secondary" : "ghost"}
            className={`w-full justify-start ${
              isActive('/founder/dashboard') || isActive('/co-founder/dashboard') || isActive('/investor/dashboard')
                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => {
              if (userRole === 'Founder') navigate('/founder/dashboard');
              else if (userRole === 'Co-Founder') navigate('/co-founder/dashboard');
              else if (userRole === 'Investor') navigate('/investor/dashboard');
              else navigate('/founder/dashboard');
            }}
          >
            <div className="w-5 h-5 bg-blue-600 rounded mr-3"></div>
            Dashboard
          </Button>
          
          <Button 
            variant={isActive('/ventures') ? "secondary" : "ghost"} 
            className={`w-full justify-start ${
              isActive('/ventures') 
                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => navigate('/ventures')}
          >
            <Users className="w-5 h-5 mr-3" />
            Ventures
          </Button>
          
          <Button 
            variant={isActive('/connections') ? "secondary" : "ghost"} 
            className={`w-full justify-start ${
              isActive('/connections') 
                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => navigate('/connections')}
          >
            <MessageCircle className="w-5 h-5 mr-3" />
            Connections
          </Button>
          
          <Button 
            variant={isActive('/subscription') ? "secondary" : "ghost"} 
            className={`w-full justify-start ${
              isActive('/subscription') 
                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => navigate('/subscription')}
          >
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

      {/* User Profile Section */}
      <div className="border-t border-gray-200">
        <UserProfileDropdown
          displayName={displayName}
          userRole={userRole}
          avatarUrl={userProfile?.avatar_url}
          initials={initials}
        />
      </div>
    </div>
  );
};
