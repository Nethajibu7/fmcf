import React from 'react';
import { UserRound, UsersRound, DollarSign } from 'lucide-react';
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
  return (
    <DialogContent className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden">
      <div className="p-8">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
            Choose Your Role
          </DialogTitle>
          <p className="text-gray-600 text-sm">
            Select your role to get started with the right experience
          </p>
        </DialogHeader>

        <div className="flex justify-center gap-4 flex-wrap">
          {/* Founder */}
          <div 
            onClick={() => onRoleSelect('founder')}
            className="w-32 p-4 rounded-lg bg-white border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all flex flex-col items-center cursor-pointer group"
          >
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-md flex items-center justify-center mb-3 group-hover:bg-blue-200 transition-colors">
              <UserRound className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-gray-800 text-center">Founder</p>
            <p className="text-xs text-gray-500 text-center mt-1">Start your venture</p>
          </div>
      
          {/* Co-Founder */}
          <div 
            onClick={() => onRoleSelect('cofounder')}
            className="w-32 p-4 rounded-lg bg-white border border-gray-200 hover:border-emerald-400 hover:shadow-md transition-all flex flex-col items-center cursor-pointer group"
          >
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-md flex items-center justify-center mb-3 group-hover:bg-emerald-200 transition-colors">
              <UsersRound className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-gray-800 text-center">Co-Founder</p>
            <p className="text-xs text-gray-500 text-center mt-1">Join a team</p>
          </div>
      
          {/* Investor */}
          <div 
            onClick={() => onRoleSelect('investor')}
            className="w-32 p-4 rounded-lg bg-white border border-gray-200 hover:border-purple-400 hover:shadow-md transition-all flex flex-col items-center cursor-pointer group"
          >
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-md flex items-center justify-center mb-3 group-hover:bg-purple-200 transition-colors">
              <DollarSign className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-gray-800 text-center">Investor</p>
            <p className="text-xs text-gray-500 text-center mt-1">Fund ventures</p>
          </div>
        </div>
      </div>
    </DialogContent>
  );
};