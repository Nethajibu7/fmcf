
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useMultiRoleAuth, UserRole } from '@/hooks/useMultiRoleAuth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { Building, Users, TrendingUp } from 'lucide-react';

interface RoleSwitcherProps {
  onRoleSwitch?: () => void;
}

const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ onRoleSwitch }) => {
  const { user } = useAuth();
  const { userRoles, currentRole, switchRole } = useMultiRoleAuth();
  const navigate = useNavigate();

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'founder':
        return <Building className="w-4 h-4" />;
      case 'cofounder':
        return <Users className="w-4 h-4" />;
      case 'investor':
        return <TrendingUp className="w-4 h-4" />;
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'founder':
        return 'Founder';
      case 'cofounder':
        return 'Co-Founder';
      case 'investor':
        return 'Investor';
    }
  };

  const getRoleDashboardPath = (role: UserRole) => {
    switch (role) {
      case 'founder':
        return '/founder/dashboard';
      case 'cofounder':
        return '/cofounder/dashboard';
      case 'investor':
        return '/investor/dashboard';
    }
  };

  const handleRoleSwitch = (role: UserRole) => {
    switchRole(role);
    navigate(getRoleDashboardPath(role));
    onRoleSwitch?.();
  };

  if (userRoles.length <= 1) {
    return null; // Don't show switcher if user has only one role
  }

  return (
    <div className="p-4 border-b">
      <div className="flex items-center space-x-3 mb-4">
        <Avatar className="h-12 w-12">
          <AvatarImage 
            src={user?.user_metadata?.avatar_url} 
            alt={user?.user_metadata?.full_name || user?.email} 
          />
          <AvatarFallback>
            {(user?.user_metadata?.full_name || user?.email || 'U')
              .split(' ')
              .map(n => n[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {user?.user_metadata?.full_name || user?.email?.split('@')[0]}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {user?.email}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground mb-2">Switch Account</p>
        {userRoles.map((role) => (
          <Button
            key={role}
            variant={currentRole === role ? "default" : "outline"}
            className="w-full justify-start h-auto p-3"
            onClick={() => handleRoleSwitch(role)}
          >
            <div className="flex items-center space-x-3 w-full">
              {getRoleIcon(role)}
              <span className="flex-1 text-left">{getRoleLabel(role)}</span>
              {currentRole === role && (
                <Badge variant="secondary" className="text-xs">
                  Active
                </Badge>
              )}
            </div>
          </Button>
        ))}
      </div>
    </div>
  );
};

export default RoleSwitcher;
