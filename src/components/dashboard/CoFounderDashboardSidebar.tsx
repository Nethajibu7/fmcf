import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, BriefcaseBusiness, Handshake, HandCoins } from 'lucide-react';
import UserProfileDropdown from './UserProfileDropdown';
import { Link, useLocation, useNavigate } from 'react-router-dom';

interface UserProfile {
  full_name: string | null;
  avatar_url: string | null;
}

interface OnboardingData {
  role: string | null;
}

export const CoFounderDashboardSidebar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userRole, setUserRole] = useState<string>('Co-Founder');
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

  // ✅ Handle navigation safely (Dashboard always goes to /dashboard)
  const handleNavigation = (path: string) => {
    if (path === '/cofounder/dashboard') {
      navigate('/cofounder/dashboard');
    } else {
      navigate(path);
    }
  };

  return (
    <div className="w-64 bg-white flex flex-col">
      {/* Logo */}
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-[215px] h-[81px]">
            {/* Logo SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" width="215" height="81" viewBox="0 0 215 81" fill="none">
              {/* ... உங்கள் Logo SVG content ... */}
            </svg>
          </div>
        </div>
      </div>

      {/* Sidebar Nav */}
      <nav className="flex-1 px-4 space-y-2">
        <Button
          variant="ghost"
          className={`w-full justify-start ${isActive('/cofounder/dashboard') ? 'bg-blue-100 text-blue-600' : ''}`}
          onClick={() => handleNavigation('/cofounder/dashboard')}
        >
          <LayoutDashboard className="h-5 w-5 mr-3" />
          Dashboard
        </Button>

        <Button
          variant="ghost"
          className={`w-full justify-start ${isActive('/cofounder/opportunities') ? 'bg-blue-100 text-blue-600' : ''}`}
          onClick={() => handleNavigation('/cofounder/opportunities')}
        >
          <BriefcaseBusiness className="h-5 w-5 mr-3" />
          Opportunities
        </Button>

        <Button
          variant="ghost"
          className={`w-full justify-start ${isActive('/cofounder/connections') ? 'bg-blue-100 text-blue-600' : ''}`}
          onClick={() => handleNavigation('/cofounder/connections')}
        >
          <Handshake className="h-5 w-5 mr-3" />
          Connections
        </Button>

        <Button
          variant="ghost"
          className={`w-full justify-start ${isActive('/cofounder/investments') ? 'bg-blue-100 text-blue-600' : ''}`}
          onClick={() => handleNavigation('/cofounder/investments')}
        >
          <HandCoins className="h-5 w-5 mr-3" />
          Investments
        </Button>
      </nav>

      {/* User Profile Dropdown */}
      <div className="p-4 border-t border-gray-200">
        <UserProfileDropdown
          displayName={displayName}
          initials={initials}
          avatarUrl={userProfile?.avatar_url}
          role={userRole}
        />
      </div>
    </div>
  );
};
