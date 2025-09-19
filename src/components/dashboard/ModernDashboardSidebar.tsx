import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { 
  LayoutDashboard, 
  BriefcaseBusiness, 
  Handshake, 
  HandCoins, 
  Settings,
  ChevronLeft,
  ChevronRight 
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

interface UserProfile {
  full_name: string | null;
  avatar_url: string | null;
}

interface OnboardingData {
  role: string | null;
}

const menuItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    getPath: (role: string) => {
      if (role === 'Founder') return '/founder/dashboard';
      if (role === 'Co-Founder') return '/co-founder/dashboard';
      if (role === 'Investor') return '/investor/dashboard';
      return '/founder/dashboard';
    },
    isActive: (path: string) => 
      path.includes('/dashboard') && !path.includes('/ventures')
  },
  {
    title: "Ventures",
    icon: BriefcaseBusiness,
    getPath: () => '/dashboard/ventures',
    isActive: (path: string) => path.includes('/ventures')
  },
  {
    title: "Connections",
    icon: Handshake,
    getPath: () => '/connections',
    isActive: (path: string) => path.includes('/connections')
  },
  {
    title: "Subscription",
    icon: HandCoins,
    getPath: () => '/subscription',
    isActive: (path: string) => path.includes('/subscription')
  },
];

const SidebarContent_: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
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

  return (
    <Sidebar 
      className={`transition-all duration-300 ease-in-out border-r border-border/40 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
      collapsible="icon"
    >
      <SidebarContent className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {/* Logo Section */}
        <div className={`p-6 border-b border-border/40 transition-all duration-300 ${
          collapsed ? 'px-3' : 'px-6'
        }`}>
          <div className="flex items-center justify-between">
            <div className={`flex items-center transition-all duration-300 ${
              collapsed ? 'justify-center w-full' : 'space-x-3'
            }`}>
              {collapsed ? (
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-sm">FM</span>
                </div>
              ) : (
                <div className="w-[150px] h-[57px]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="150" height="57" viewBox="0 0 215 81" fill="none" className="w-full h-full">
                    <g clipPath="url(#clip0_437_14747)">
                      <path d="M11.1925 55.5735C11.2626 55.5894 11.2913 55.6149 11.2913 55.6596V57.9357C11.2913 58.0058 11.2626 58.0345 11.1925 58.0345H2.47376V64.5759H9.49973C9.56986 64.5919 9.59855 64.6174 9.59855 64.6748V66.8935C9.59855 66.9636 9.56986 66.9923 9.49973 66.9923H2.47376V75.3699C2.47376 75.4401 2.44507 75.4687 2.37493 75.4687H0.0988227C0.0286905 75.4687 0 75.4401 0 75.3699V55.6564C0.0159391 55.599 0.0414418 55.5703 0.0988227 55.5703H11.1925V55.5735Z" fill="#1C1C1C"/>
                      <path d="M82.4054 30.4534C83.9738 30.1665 85.5996 29.5991 87.2764 28.7384C92.4024 25.3688 95.0037 20.9633 95.0037 15.6428V15.0658C95.0037 12.5761 94.3279 10.0959 92.9794 7.6732C89.6673 2.60455 85.3286 0.0351562 80.0846 0.0351562H79.3068C76.8267 0.0351562 74.3179 0.752418 71.8218 2.17738C66.887 5.49591 64.3878 9.7931 64.3878 14.9542V15.7607C64.3878 18.2217 65.0923 20.7305 66.5013 23.2457C69.2683 27.323 72.6921 29.733 76.7055 30.4502C74.6239 30.769 72.5359 31.515 70.4478 32.704C66.9667 35.0471 64.5472 37.795 63.2051 40.9254H69.6827C72.0832 37.5145 75.2583 35.8122 79.2335 35.8122H79.6607C80.8784 35.8122 82.2045 36.0481 83.5817 36.5007C86.1256 37.6611 88.0415 39.1371 89.3485 40.9286H95.5775C95.3193 40.2879 95.0037 39.6663 94.653 39.0351C91.3727 34.0174 87.2764 31.1707 82.4022 30.4566L82.4054 30.4534Z" fill="#205CD3"/>
                    </g>
                  </svg>
                </div>
              )}
            </div>
            <SidebarTrigger className="h-8 w-8 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </SidebarTrigger>
          </div>
        </div>

        {/* Navigation Menu */}
        <SidebarGroup className="px-3 py-2">
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = item.isActive(location.pathname);
                const path = item.getPath(userRole);
                
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild
                      className={`w-full rounded-lg transition-all duration-200 hover:bg-accent/50 ${
                        collapsed ? 'justify-center px-3' : 'justify-start px-3'
                      } ${
                        isActive 
                          ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm' 
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <button
                        onClick={() => navigate(path)}
                        className="flex items-center w-full"
                      >
                        <item.icon className={`h-5 w-5 flex-shrink-0 transition-colors ${
                          isActive ? 'text-primary-foreground' : ''
                        }`} />
                        {!collapsed && (
                          <span className="ml-3 text-sm font-medium transition-all duration-200">
                            {item.title}
                          </span>
                        )}
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Status Cards */}
        {!collapsed && (
          <div className="px-6 py-4 space-y-3">
            <div className="bg-card rounded-lg p-4 border border-border/40 shadow-sm">
              <div className="text-sm font-medium text-foreground mb-2">Connected Founders</div>
              <div className="text-2xl font-bold text-primary mb-1">12</div>
              <div className="text-xs text-muted-foreground">+2 this week</div>
            </div>
            
            <div className="bg-card rounded-lg p-4 border border-border/40 shadow-sm">
              <div className="text-sm font-medium text-foreground mb-2">Ventures Matched</div>
              <div className="text-2xl font-bold text-primary mb-1">8</div>
              <div className="text-xs text-muted-foreground">+1 this week</div>
            </div>
          </div>
        )}

        {/* User Profile */}
        <div className={`mt-auto p-6 border-t border-border/40 transition-all duration-300 ${
          collapsed ? 'px-3' : 'px-6'
        }`}>
          <div className={`flex items-center transition-all duration-300 ${
            collapsed ? 'justify-center' : 'space-x-3'
          }`}>
            <Avatar className="h-8 w-8 ring-2 ring-border/40">
              <AvatarImage src={userProfile?.avatar_url || ''} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {initials}
              </AvatarFallback>
            </Avatar>
            
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-foreground truncate">
                  {displayName}
                </div>
                <div className="text-xs text-muted-foreground">
                  {userRole}
                </div>
              </div>
            )}
            
            {!collapsed && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-md hover:bg-accent"
                onClick={() => navigate('/profile-settings')}
              >
                <Settings className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
};

export const ModernDashboardSidebar: React.FC = () => {
  return (
    <SidebarProvider defaultOpen={true}>
      <SidebarContent_ />
    </SidebarProvider>
  );
};