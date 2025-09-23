
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useMultiRoleAuth } from '@/hooks/useMultiRoleAuth';
import { supabase } from '@/integrations/supabase/client';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { CircleChevronUp, Settings, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import RoleSwitcher from './RoleSwitcher';

const UserProfileDropdown: React.FC = () => {
  const { user, signOut } = useAuth();
  const { userRoles, currentRole } = useMultiRoleAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      setUserProfile(data);
    };

    fetchUserProfile();

    // Subscribe to profile changes to auto-update when name changes
    const subscription = supabase
      .channel('profile_changes')
      .on('postgres_changes', 
        { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'profiles',
          filter: `id=eq.${user?.id}` 
        }, 
        () => {
          fetchUserProfile();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleSettings = () => {
    // Navigate to role-specific settings page
    if (currentRole === 'cofounder') {
      navigate('/cofounder/settings/profile');
    } else {
      navigate('/settings/profile');
    }
    setIsOpen(false);
  };

  const handleRoleSwitch = () => {
    setIsOpen(false);
  };

  if (!user) return null;

  const displayName = userProfile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0];
  const avatarUrl = userProfile?.avatar_url || user.user_metadata?.avatar_url;
  
  const initials = (displayName || 'U')
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          className="w-full flex items-center  justify-between p-3 hover:bg-accent/50 rounded-lg transition-colors"
        >
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10 border-2 border-border">
              <AvatarImage 
                src={avatarUrl} 
                alt={displayName} 
              />
              <AvatarFallback className="bg-primary/10 text-primary font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="text-left">
              <div className="text-sm font-medium text-foreground leading-tight">
                {displayName}
              </div>
              <div className="text-xs text-muted-foreground capitalize">
                {currentRole || userRoles[0] || 'User'}
              </div>
            </div>
          </div>
          <CircleChevronUp className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        {userRoles.length > 1 && (
          <>
            <RoleSwitcher onRoleSwitch={handleRoleSwitch} />
            <DropdownMenuSeparator />
          </>
        )}
        
        <DropdownMenuItem onClick={handleSettings} className="cursor-pointer">
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive">
          <LogOut className="mr-2 h-4 w-4" />
          Log Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserProfileDropdown;
