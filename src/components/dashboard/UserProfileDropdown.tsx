
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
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
  const { signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const { error } = await signOut();
      if (error) {
        toast({
          title: "Logout Error",
          description: "There was an issue signing you out. Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "See you again soon! 👋",
        description: "You've been signed out peacefully. Your data is safely stored.",
        variant: "default",
      });
      
      navigate('/auth');
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        title: "Logout Error",
        description: "There was an issue signing you out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSettings = () => {
    // Placeholder for settings functionality
    toast({
      title: "Settings",
      description: "Settings page coming soon!",
      variant: "default",
    });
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
              <p className="font-bold text-gray-900 truncate">{displayName}</p>
              <p className="text-sm text-gray-500 truncate">{userRole}</p>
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
          onClick={handleLogout}
          className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          <LogOut className="w-4 h-4 mr-3" />
          Log out
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          onClick={handleSettings}
          className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          <Settings className="w-4 h-4 mr-3" />
          Settings
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
</DropdownMenuTrigger>

<DropdownMenuContent 
  align="end" 
  className="w-48 bg-white border border-gray-200 shadow-lg rounded-lg"
  sideOffset={5}
>
  <DropdownMenuItem 
    onClick={handleLogout}
    className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
  >
    <LogOut className="w-4 h-4 mr-3" />
    Log out
  </DropdownMenuItem>
  
  <DropdownMenuItem 
    onClick={handleSettings}
    className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
  >
    <Settings className="w-4 h-4 mr-3" />
    Settings
  </DropdownMenuItem>
</DropdownMenuContent>
</DropdownMenu>
);
};
