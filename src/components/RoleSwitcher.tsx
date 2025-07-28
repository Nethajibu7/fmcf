import React from 'react';
import { UserRole, useUserRoles } from '@/hooks/useUserRoles';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building, TrendingUp, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const roleConfig = {
  founder: {
    title: 'Founder',
    icon: Building,
    dashboard: '/founder/dashboard'
  },
  cofounder: {
    title: 'Co-Founder',
    icon: Users,
    dashboard: '/cofounder/dashboard'
  },
  investor: {
    title: 'Investor',
    icon: TrendingUp,
    dashboard: '/investor/dashboard'
  }
};

export const RoleSwitcher: React.FC = () => {
  const { roles, currentRole, switchRole } = useUserRoles();
  const navigate = useNavigate();

  const handleRoleSwitch = (role: UserRole) => {
    switchRole(role);
    const dashboard = roleConfig[role].dashboard;
    navigate(dashboard);
  };

  const handleAddRole = () => {
    navigate('/role-selection');
  };

  if (roles.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Roles</CardTitle>
          <CardDescription>You don't have any roles yet.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleAddRole}>
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Role
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Switch Roles</CardTitle>
        <CardDescription>
          You have {roles.length} role{roles.length !== 1 ? 's' : ''}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Role Display */}
        <div>
          <label className="text-sm font-medium">Current Role</label>
          {currentRole && (
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="default" className="flex items-center gap-2">
                {React.createElement(roleConfig[currentRole].icon, { className: "h-3 w-3" })}
                {roleConfig[currentRole].title}
              </Badge>
            </div>
          )}
        </div>

        {/* Role Selection */}
        {roles.length > 1 && (
          <div>
            <label className="text-sm font-medium">Switch To</label>
            <Select value={currentRole || ''} onValueChange={(value) => handleRoleSwitch(value as UserRole)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => {
                  const config = roleConfig[role];
                  const Icon = config.icon;
                  return (
                    <SelectItem key={role} value={role}>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {config.title}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Add Role Button */}
        <div className="pt-2 border-t">
          <Button variant="outline" onClick={handleAddRole} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Another Role
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};