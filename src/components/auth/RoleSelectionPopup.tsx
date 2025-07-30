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
          <p className="text-gray-600">
            Select your role to get started with your personalized experience
          </p>
        </DialogHeader>

        <div className="flex justify-center gap-4 flex-wrap">
          {/* Founder */}
          <div 
            onClick={() => onRoleSelect('founder')}
            className="w-32 p-4 rounded-lg bg-white border border-gray-200 transition-all flex flex-col items-center cursor-pointer hover:border-blue-400 hover:shadow-md hover:bg-blue-50"
          >
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-md flex items-center justify-center mb-3">
              <UserRound className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-gray-800 text-center mb-1">Founder</h3>
            <p className="text-xs text-gray-500 text-center">Start and lead ventures</p>
          </div>
      
          {/* Co-Founder */}
          <div 
            onClick={() => onRoleSelect('cofounder')}
            className="w-32 p-4 rounded-lg bg-white border border-gray-200 transition-all flex flex-col items-center cursor-pointer hover:border-emerald-400 hover:shadow-md hover:bg-emerald-50"
          >
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-md flex items-center justify-center mb-3">
              <UsersRound className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-gray-800 text-center mb-1">Co-Founder</h3>
            <p className="text-xs text-gray-500 text-center">Join founding teams</p>
          </div>
      
          {/* Investor */}
          <div 
            onClick={() => onRoleSelect('investor')}
            className="w-32 p-4 rounded-lg bg-white border border-gray-200 transition-all flex flex-col items-center cursor-pointer hover:border-purple-400 hover:shadow-md hover:bg-purple-50"
          >
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-md flex items-center justify-center mb-3">
              <DollarSign className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-gray-800 text-center mb-1">Investor</h3>
            <p className="text-xs text-gray-500 text-center">Fund promising ventures</p>
          </div>
        </div>
      </div>
    </DialogContent>
  );
};