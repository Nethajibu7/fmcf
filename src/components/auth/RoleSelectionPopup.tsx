import React, { useState } from 'react';
import { Briefcase, Users, DollarSign } from 'lucide-react';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface RoleSelectionPopupProps {
  onRoleSelect: (role: 'founder' | 'cofounder' | 'investor') => void;
  onClose: () => void;
}

export const RoleSelectionPopup: React.FC<RoleSelectionPopupProps> = ({ 
  onRoleSelect, 
  onClose 
}) => {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const roles = [
    {
      id: 'founder' as const,
      title: 'Founder',
      description: 'Build and lead your venture',
      icon: Briefcase,
      color: 'from-blue-500 to-blue-600',
      hoverColor: 'hover:from-blue-600 hover:to-blue-700',
    },
    {
      id: 'cofounder' as const,
      title: 'Co-Founder',
      description: 'Collaborate and co-create',
      icon: Users,
      color: 'from-emerald-500 to-emerald-600',
      hoverColor: 'hover:from-emerald-600 hover:to-emerald-700',
    },
    {
      id: 'investor' as const,
      title: 'Investor',
      description: 'Fund and support ventures',
      icon: DollarSign,
      color: 'from-purple-500 to-purple-600',
      hoverColor: 'hover:from-purple-600 hover:to-purple-700',
    },
  ];

  const handleRoleClick = (roleId: 'founder' | 'cofounder' | 'investor') => {
    setSelectedRole(roleId);
    // Add a small delay for visual feedback
    setTimeout(() => {
      onRoleSelect(roleId);
    }, 200);
  };

  return (
    <DialogContent className="sm:max-w-lg bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden">
      <div className="p-8">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
            Choose Your Role
          </DialogTitle>
          <p className="text-gray-600">
            Select how you'd like to engage with our platform
          </p>
        </DialogHeader>

        <div className="space-y-4">
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;
            
            return (
              <button
                key={role.id}
                onClick={() => handleRoleClick(role.id)}
                className={`
                  w-full p-6 rounded-xl bg-gradient-to-r ${role.color} ${role.hoverColor}
                  text-white transition-all duration-300 transform hover:scale-105 hover:shadow-lg
                  ${isSelected ? 'scale-105 shadow-lg ring-4 ring-white ring-opacity-50' : ''}
                  focus:outline-none focus:ring-4 focus:ring-white focus:ring-opacity-50
                `}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  
                  <div className="text-left flex-1">
                    <h3 className="font-bold text-lg">{role.title}</h3>
                    <p className="text-white text-opacity-90 text-sm">
                      {role.description}
                    </p>
                  </div>
                  
                  <div className="w-6 h-6 border-2 border-white border-opacity-50 rounded-full flex items-center justify-center">
                    {isSelected && (
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={onClose}
            className="text-gray-600 hover:text-gray-800 font-medium text-sm transition-colors"
          >
            ← Back
          </button>
        </div>
      </div>
    </DialogContent>
  );
};