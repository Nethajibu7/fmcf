
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Users, MessageCircle, CreditCard, LayoutDashboard, ChevronDown } from 'lucide-react';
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
    <div className="w-64 bg-white border-r border-gray-100 flex flex-col shadow-sm">
      {/* Logo */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="w-[215px] h-[81px] flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="180" height="68" viewBox="0 0 215 81" fill="none">
              <g clipPath="url(#clip0_437_14747)">
                <path d="M11.1925 55.5735C11.2626 55.5894 11.2913 55.6149 11.2913 55.6596V57.9357C11.2913 58.0058 11.2626 58.0345 11.1925 58.0345H2.47376V64.5759H9.49973C9.56986 64.5919 9.59855 64.6174 9.59855 64.6748V66.8935C9.59855 66.9636 9.56986 66.9923 9.49973 66.9923H2.47376V75.3699C2.47376 75.4401 2.44507 75.4687 2.37493 75.4687H0.0988227C0.0286905 75.4687 0 75.4401 0 75.3699V55.6564C0.0159391 55.599 0.0414418 55.5703 0.0988227 55.5703H11.1925V55.5735Z" fill="#1C1C1C"/>
                <path d="M150.871 39.0319C147.591 34.0142 143.494 31.1675 138.614 30.4534C140.182 30.1665 141.808 29.5991 143.485 28.7384C148.611 25.3688 151.212 20.9633 151.212 15.6428V15.0658C151.212 12.5761 150.536 10.0991 149.188 7.6732C145.876 2.60455 141.537 0.0351562 136.293 0.0351562H135.515C133.035 0.0351562 130.526 0.752418 128.03 2.17738C123.095 5.49591 120.596 9.7931 120.596 14.9542V15.7607C120.596 18.2217 121.301 20.7305 122.71 23.2457C125.477 27.323 128.9 29.733 132.911 30.4502C130.829 30.769 128.741 31.515 126.662 32.704C123.172 35.0471 120.762 37.795 119.41 40.9254H125.888C128.288 37.5145 131.473 35.8122 135.439 35.8122H135.866C137.093 35.8122 138.41 36.0481 139.796 36.5007C142.34 37.6611 144.256 39.1371 145.563 40.9286H151.792C151.521 40.2879 151.218 39.6663 150.868 39.0351L150.871 39.0319Z" fill="#205CD3"/>
              </g>
              <defs>
                <clipPath id="clip0_437_14747">
                  <rect width="215" height="80.8179" fill="white"/>
                </clipPath>
              </defs>
            </svg>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 p-6">
        <nav className="space-y-2">
          <Button
            variant={isActive('/dashboard') || isActive('/founder/dashboard') || isActive('/co-founder/dashboard') || isActive('/investor/dashboard') ? 'default' : 'ghost'}
            className={`w-full justify-start ${
              isActive('/dashboard') || isActive('/founder/dashboard') || isActive('/co-founder/dashboard') || isActive('/investor/dashboard')
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => {
              if (userRole === 'Founder') navigate('/founder/dashboard');
              else if (userRole === 'Co-Founder') navigate('/co-founder/dashboard');
              else if (userRole === 'Investor') navigate('/investor/dashboard');
              else navigate('/dashboard');
            }}
          >
            <LayoutDashboard className="w-5 h-5 mr-3" />
            Dashboard
          </Button>
          
          <Button 
            variant={isActive('/ventures') ? 'default' : 'ghost'} 
            className={`w-full justify-start ${
              isActive('/ventures') 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => navigate('/ventures')}
          >
            <Users className="w-5 h-5 mr-3" />
            Ventures
          </Button>
          
          <Button 
            variant={isActive('/connections') ? 'default' : 'ghost'} 
            className={`w-full justify-start ${
              isActive('/connections') 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => navigate('/connections')}
          >
            <MessageCircle className="w-5 h-5 mr-3" />
            Connections
          </Button>
          
          <Button 
            variant={isActive('/subscription') ? 'default' : 'ghost'} 
            className={`w-full justify-start ${
              isActive('/subscription') 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => navigate('/subscription')}
          >
            <CreditCard className="w-5 h-5 mr-3" />
            Subscription
          </Button>
        </nav>
      </div>

      {/* User Profile Card */}
      <div className="p-6 border-t border-gray-100 bg-gray-50">
        <div className="flex items-center space-x-3 p-3 rounded-lg bg-white shadow-sm border">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white font-medium text-sm">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 text-sm truncate">{displayName}</p>
            <p className="text-xs text-gray-500">{userRole}</p>
          </div>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </div>
      </div>
    </div>
  );
};
