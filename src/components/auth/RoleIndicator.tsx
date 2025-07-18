import React, { useState } from 'react';
import { UserRole } from '@/hooks/useMultiRoleAuth';
import { Building, Users, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface RoleIndicatorProps {
  selectedRole: UserRole | null;
  onRoleSelect: (role: UserRole) => void;
}

export const RoleIndicator: React.FC<RoleIndicatorProps> = ({ selectedRole, onRoleSelect }) => {
  const roleOptions = [
    {
      value: 'founder' as UserRole,
      label: '💡 Founder',
      icon: Building,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 hover:bg-blue-100',
      borderColor: 'border-blue-200'
    },
    {
      value: 'cofounder' as UserRole,
      label: '🤝 Co-Founder',
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50 hover:bg-green-100',
      borderColor: 'border-green-200'
    },
    {
      value: 'investor' as UserRole,
      label: '💼 Investor',
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 hover:bg-purple-100',
      borderColor: 'border-purple-200'
    }
  ];

  return (
    <div className="mt-6">
      <p className="text-sm font-medium text-muted-foreground mb-3 text-center">
        Signing in as:
      </p>
      <div className="grid grid-cols-3 gap-2">
        {roleOptions.map((role) => {
          const IconComponent = role.icon;
          const isSelected = selectedRole === role.value;
          
          return (
            <Card
              key={role.value}
              className={`cursor-pointer transition-all duration-200 p-3 text-center ${
                isSelected 
                  ? 'ring-2 ring-primary ring-offset-1 bg-primary/10 border-primary' 
                  : `${role.bgColor} ${role.borderColor} hover:shadow-sm`
              }`}
              onClick={() => onRoleSelect(role.value)}
            >
              <div className="flex flex-col items-center space-y-1">
                <IconComponent className={`h-4 w-4 ${isSelected ? 'text-primary' : role.color}`} />
                <span className={`text-xs font-medium ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                  {role.label.split(' ')[1]} {/* Remove emoji for compact view */}
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};