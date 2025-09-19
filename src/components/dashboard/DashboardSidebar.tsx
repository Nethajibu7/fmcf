import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { LayoutDashboard, BriefcaseBusiness, Handshake, HandCoins, ChevronLeft, User } from 'lucide-react';
import UserProfileDropdown from './UserProfileDropdown';
import { useNavigate, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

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
  const [isCollapsed, setIsCollapsed] = useState(false);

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

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const menuItems = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      path: userRole === 'Founder' ? '/founder/dashboard' : userRole === 'Co-Founder' ? '/co-founder/dashboard' : userRole === 'Investor' ? '/investor/dashboard' : '/founder/dashboard',
      isActive: isActive('/founder/dashboard') || isActive('/co-founder/dashboard') || isActive('/investor/dashboard')
    },
    {
      name: 'Ventures',
      icon: BriefcaseBusiness,
      path: '/dashboard/ventures',
      isActive: isActive('/dashboard/ventures')
    },
    {
      name: 'Connections',
      icon: Handshake,
      path: '/connections',
      isActive: isActive('/connections')
    },
    {
      name: 'Subscription',
      icon: HandCoins,
      path: '/subscription',
      isActive: isActive('/subscription')
    }
  ];

  return (
    <div className={cn(
      "bg-sidebar-background border-r border-sidebar-border flex flex-col transition-all duration-300 ease-in-out h-full shadow-sm",
      isCollapsed ? "w-20" : "w-64"
    )}>
      {/* Header with Logo and Toggle */}
      <div className="p-4 border-b border-sidebar-border/50">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="w-[140px] h-[50px] transition-all duration-300 opacity-100">
              <svg xmlns="http://www.w3.org/2000/svg" width="140" height="50" viewBox="0 0 215 81" fill="none" className="w-full h-full">
                <g clipPath="url(#clip0_437_14747)">
                  <path d="M11.1925 55.5735C11.2626 55.5894 11.2913 55.6149 11.2913 55.6596V57.9357C11.2913 58.0058 11.2626 58.0345 11.1925 58.0345H2.47376V64.5759H9.49973C9.56986 64.5919 9.59855 64.6174 9.59855 64.6748V66.8935C9.59855 66.9636 9.56986 66.9923 9.49973 66.9923H2.47376V75.3699C2.47376 75.4401 2.44507 75.4687 2.37493 75.4687H0.0988227C0.0286905 75.4687 0 75.4401 0 75.3699V55.6564C0.0159391 55.599 0.0414418 55.5703 0.0988227 55.5703H11.1925V55.5735Z" fill="hsl(var(--sidebar-primary))"/>
                  <path d="M82.4054 30.4534C83.9738 30.1665 85.5996 29.5991 87.2764 28.7384C92.4024 25.3688 95.0037 20.9633 95.0037 15.6428V15.0658C95.0037 12.5761 94.3279 10.0959 92.9794 7.6732C89.6673 2.60455 85.3286 0.0351562 80.0846 0.0351562H79.3068C76.8267 0.0351562 74.3179 0.752418 71.8218 2.17738C66.887 5.49591 64.3878 9.7931 64.3878 14.9542V15.7607C64.3878 18.2217 65.0923 20.7305 66.5013 23.2457C69.2683 27.323 72.6921 29.733 76.7055 30.4502C74.6239 30.769 72.5359 31.515 70.4478 32.704C66.9667 35.0471 64.5472 37.795 63.2051 40.9254H69.6827C72.0832 37.5145 75.2583 35.8122 79.2335 35.8122H79.6607C80.8784 35.8122 82.2045 36.0481 83.5817 36.5007C86.1256 37.6611 88.0415 39.1371 89.3485 40.9286H95.5775C95.3193 40.2879 95.0037 39.6663 94.653 39.0351C91.3727 34.0174 87.2764 31.1707 82.4022 30.4566L82.4054 30.4534Z" fill="#205CD3"/>
                </g>
                <defs>
                  <clipPath id="clip0_437_14747">
                    <rect width="215" height="80.8179" fill="white"/>
                  </clipPath>
                </defs>
              </svg>
            </div>
          )}
          
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className={cn(
              "h-9 w-9 text-sidebar-foreground hover:bg-sidebar-accent rounded-lg transition-all duration-300 hover:scale-105",
              isCollapsed && "mx-auto"
            )}
          >
            <ChevronLeft className={cn(
              "h-4 w-4 transition-transform duration-300",
              isCollapsed && "rotate-180"
            )} />
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 p-3">
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.name}
                variant="ghost"
                onClick={() => navigate(item.path)}
                className={cn(
                  "w-full transition-all duration-200 hover:bg-sidebar-accent rounded-xl group relative overflow-hidden",
                  isCollapsed ? "justify-center p-3 h-12" : "justify-start p-3 h-12",
                  item.isActive 
                    ? "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90 shadow-md" 
                    : "text-sidebar-foreground hover:text-sidebar-accent-foreground hover:scale-[1.02]"
                )}
              >
                <Icon className={cn(
                  "h-5 w-5 transition-all duration-200",
                  !isCollapsed && "mr-3",
                  item.isActive && "text-sidebar-primary-foreground"
                )} />
                {!isCollapsed && (
                  <span className="font-medium transition-all duration-300 text-sm">
                    {item.name}
                  </span>
                )}
                
                {/* Active indicator */}
                {item.isActive && (
                  <div className="absolute right-2 w-2 h-2 bg-sidebar-primary-foreground rounded-full opacity-75" />
                )}
              </Button>
            );
          })}
        </nav>

        {/* Status Section */}
        {!isCollapsed && (
          <div className="mt-8 space-y-3 transition-all duration-300">
            <div className="bg-sidebar-accent/50 rounded-xl p-4 border border-sidebar-border/30">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-sidebar-foreground">Connected Founders</span>
                <span className="text-xs font-bold text-sidebar-primary bg-sidebar-primary/10 px-2 py-1 rounded-full">8</span>
              </div>
              <Progress value={80} className="h-1.5" />
            </div>
            
            <div className="bg-sidebar-accent/50 rounded-xl p-4 border border-sidebar-border/30">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-sidebar-foreground">Ventures Matched</span>
                <span className="text-xs font-bold text-sidebar-primary bg-sidebar-primary/10 px-2 py-1 rounded-full">12</span>
              </div>
              <Progress value={60} className="h-1.5" />
            </div>

            <p className="text-xs text-sidebar-foreground/60 text-center italic px-2 leading-relaxed">
              Upgrade your plan for more connections
            </p>
          </div>
        )}
      </div>

      {/* User Profile Section */}
      <div className="p-3 border-t border-sidebar-border/50 mt-auto">
        {isCollapsed ? (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="icon"
              className="h-12 w-12 rounded-xl hover:bg-sidebar-accent text-sidebar-foreground transition-all duration-200 hover:scale-105"
            >
              <div className="w-8 h-8 bg-sidebar-primary rounded-full flex items-center justify-center text-sidebar-primary-foreground text-xs font-medium border-2 border-sidebar-primary/20">
                {userProfile?.avatar_url ? (
                  <img 
                    src={userProfile.avatar_url} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>
            </Button>
          </div>
        ) : (
          <div className="flex items-center space-x-3 p-2 rounded-xl hover:bg-sidebar-accent/50 transition-all duration-200">
            <div className="w-10 h-10 bg-sidebar-primary rounded-full flex items-center justify-center text-sidebar-primary-foreground font-medium border-2 border-sidebar-primary/20">
              {userProfile?.avatar_url ? (
                <img 
                  src={userProfile.avatar_url} 
                  alt="Profile" 
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {displayName}
              </p>
              <p className="text-xs text-sidebar-foreground/70 font-medium">{userRole}</p>
            </div>
            <UserProfileDropdown />
          </div>
        )}
      </div>
    </div>
  );
};