
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChevronDown, LogOut, Settings } from 'lucide-react';

interface UserProfileDropdownProps {
  displayName: string;
  userRole: string;
  avatarUrl?: string | null;
  initials: string;
}

export const UserProfileDropdown: React.FC<UserProfileDropdownProps> = ({
  displayName,
  userRole,
  avatarUrl,
  initials
}) => {
  const { signOut, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [actualUserRole, setActualUserRole] = useState<string>(userRole || 'Member');

  // Fetch the actual user role from Supabase
  useEffect(() => {
    const fetchUserRole = async () => {
      if (!user) return;

      try {
        // First try to get role from onboarding_data table
        const { data: onboardingData, error: onboardingError } = await supabase
          .from('onboarding_data')
          .select('role')
          .eq('user_id', user.id)
          .single();

        if (onboardingData?.role) {
          setActualUserRole(onboardingData.role);
          return;
        }

        // Fallback to profiles table
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileData && (profileData.looking_for || profileData.venture_status)) {
          // Determine role based on profile data
          if (profileData.looking_for?.toLowerCase().includes('investor')) {
            setActualUserRole('Investor');
          } else if (profileData.venture_status?.some((status: string) => 
            status.toLowerCase().includes('founder'))) {
            setActualUserRole('Founder');
          } else {
            setActualUserRole('Member');
          }
        }
      } catch (error) {
        console.error('Error fetching user role:', error);
        setActualUserRole('Member');
      }
    };

    fetchUserRole();
  }, [user]);

  const handleLogout = async () => {
    try {
      // First, try to get the current session to check if it's valid
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.log('Session check error:', sessionError);
        // If session is invalid, just clear local state and redirect
        toast({
          title: "See you again soon! 👋",
          description: "You've been signed out peacefully.",
          variant: "default",
        });
        navigate('/auth');
        return;
      }

      // If no session exists, user is already logged out
      if (!session) {
        console.log('No active session found');
        toast({
          title: "See you again soon! 👋",
          description: "You've been signed out peacefully.",
          variant: "default",
        });
        navigate('/auth');
        return;
      }

      // Try to sign out with the valid session
      const { error } = await signOut();
      
      if (error) {
        console.error('Logout error details:', error);
        
        // If the error is about session not found, treat it as success
        if (error.message?.includes('session') || error.message?.includes('Session')) {
          toast({
            title: "See you again soon! 👋",
            description: "You've been signed out peacefully.",
            variant: "default",
          });
          navigate('/auth');
          return;
        }
        
        // For other errors, show the error message
        toast({
          title: "Logout Error",
          description: error.message || "There was an issue signing you out. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Successful logout
      toast({
        title: "See you again soon! 👋",
        description: "You've been signed out peacefully. Your data is safely stored.",
        variant: "default",
      });
      
      navigate('/auth');
    } catch (error) {
      console.error('Unexpected logout error:', error);
      
      // Even if there's an unexpected error, still redirect to auth
      toast({
        title: "See you again soon! 👋",
        description: "You've been signed out peacefully.",
        variant: "default",
      });
      navigate('/auth');
    }
  };

  const handleSettings = () => {
    navigate('/settings/profile');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="w-full justify-start p-0 h-auto hover:bg-gray-50">
          <div className="flex items-center space-x-3 w-full p-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={avatarUrl || undefined} alt={displayName} />
              <AvatarFallback className="bg-gradient-to-r from-orange-400 to-yellow-500 text-white font-medium text-sm">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 text-left">
              <p className="font-bold text-gray-900 truncate">
                {displayName || 'User'}
              </p>
              <p className="text-sm text-gray-500 truncate">{actualUserRole}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="end" 
        className="w-48 bg-white border border-gray-200 shadow-lg rounded-lg"
        sideOffset={5}
      >
        <DropdownMenuItem 
          onClick={handleSettings}
          className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          <Settings className="w-4 h-4 mr-3" />
          Settings
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          onClick={handleLogout}
          className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          <LogOut className="w-4 h-4 mr-3" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
