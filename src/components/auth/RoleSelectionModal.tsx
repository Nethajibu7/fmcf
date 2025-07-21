import React from 'react';
import { Briefcase, Users, DollarSign } from 'lucide-react';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface RoleSelectionModalProps {
  onClose: () => void;
  onRoleSelect: (role: 'founder' | 'cofounder' | 'investor') => void;
}

export const RoleSelectionModal: React.FC<RoleSelectionModalProps> = ({ onClose, onRoleSelect }) => {
  const roles = [
    {
      id: 'founder' as const,
      title: 'Founder',
      icon: Briefcase,
      description: 'Building the next big thing',
      gradient: 'from-blue-500 to-blue-700',
      iconColor: 'text-blue-600'
    },
    {
      id: 'cofounder' as const,
      title: 'Co-Founder',
      icon: Users,
      description: 'Ready to collaborate and build',
      gradient: 'from-green-500 to-green-700',
      iconColor: 'text-green-600'
    },
    {
      id: 'investor' as const,
      title: 'Investor',
      icon: DollarSign,
      description: 'Looking for the next opportunity',
      gradient: 'from-purple-500 to-purple-700',
      iconColor: 'text-purple-600'
    }
  ];

  return (
    <DialogContent className="sm:max-w-2xl bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden">
      <div className="p-8">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
            Who are you?
          </DialogTitle>
          <p className="text-gray-600">Choose your role to get started</p>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const IconComponent = role.icon;
            return (
              <Button
                key={role.id}
                onClick={() => onRoleSelect(role.id)}
                variant="outline"
                className="h-auto p-6 border-2 border-gray-200 rounded-xl hover:border-gray-300 transition-all duration-300 hover:shadow-lg group"
              >
                <div className="text-center space-y-4">
                  <div className={`mx-auto w-16 h-16 rounded-full bg-gradient-to-br ${role.gradient} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{role.title}</h3>
                    <p className="text-sm text-gray-600">{role.description}</p>
                  </div>
                </div>
              </Button>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            You can always change this later in your profile settings
          </p>
        </div>
      </div>
    </DialogContent>
  );
};