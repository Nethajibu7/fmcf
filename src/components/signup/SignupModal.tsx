import React, { useState } from 'react';
import { X, UserRound, UsersRound, DollarSign } from 'lucide-react';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SocialAuthButtons } from './SocialAuthButtons';
import { SignupForm } from './SignupForm';

interface SignupModalProps {
  onClose: () => void;
  onSwitchToSignIn?: () => void;
}

export const SignupModal: React.FC<SignupModalProps> = ({ onClose, onSwitchToSignIn }) => {
  const [selectedRole, setSelectedRole] = useState<'founder' | 'cofounder' | 'investor' | null>(null);

  return (
    <DialogContent className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
      <div className="p-8">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
            Sign up
          </DialogTitle>
        </DialogHeader>

        {/* Role Selection Section */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-600 mb-4 text-center">
            Choose your role to get started
          </label>
          
          <div className="flex justify-center gap-4 flex-wrap">
            {/* Founder */}
            <div 
              onClick={() => setSelectedRole('founder')}
              className={`w-28 p-3 rounded-lg bg-white border transition-all flex flex-col items-center cursor-pointer ${
                selectedRole === 'founder' 
                  ? 'border-blue-400 shadow-md bg-blue-50' 
                  : 'border-gray-200 hover:border-blue-400 hover:shadow-md'
              }`}
            >
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-md flex items-center justify-center mb-2">
                <UserRound className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-gray-800 text-center">Founder</p>
            </div>
        
            {/* Co-Founder */}
            <div 
              onClick={() => setSelectedRole('cofounder')}
              className={`w-28 p-3 rounded-lg bg-white border transition-all flex flex-col items-center cursor-pointer ${
                selectedRole === 'cofounder' 
                  ? 'border-emerald-400 shadow-md bg-emerald-50' 
                  : 'border-gray-200 hover:border-emerald-400 hover:shadow-md'
              }`}
            >
              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-md flex items-center justify-center mb-2">
                <UsersRound className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-gray-800 text-center">Co-Founder</p>
            </div>
        
            {/* Investor */}
            <div 
              onClick={() => setSelectedRole('investor')}
              className={`w-28 p-3 rounded-lg bg-white border transition-all flex flex-col items-center cursor-pointer ${
                selectedRole === 'investor' 
                  ? 'border-purple-400 shadow-md bg-purple-50' 
                  : 'border-gray-200 hover:border-purple-400 hover:shadow-md'
              }`}
            >
              <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-md flex items-center justify-center mb-2">
                <DollarSign className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-gray-800 text-center">Investor</p>
            </div>
          </div>
        </div>

        <SocialAuthButtons />
        <SignupForm onSubmitSuccess={onClose} onSwitchToSignIn={onSwitchToSignIn} selectedRole={selectedRole} />
        
        {/* Switch to Sign In */}
        <div className="mt-6 text-left">
          <p className="text-sm text-gray-600">
            Already registered?{' '}
            <button
              type="button"
              onClick={onSwitchToSignIn}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </DialogContent>
  );
};