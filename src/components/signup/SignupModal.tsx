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
  selectedRole?: 'founder' | 'cofounder' | 'investor' | null;
}

export const SignupModal: React.FC<SignupModalProps> = ({ onClose, onSwitchToSignIn, selectedRole: propSelectedRole }) => {
  const [selectedRole, setSelectedRole] = useState<'founder' | 'cofounder' | 'investor' | null>(propSelectedRole || null);

  return (
    <DialogContent className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
      <div className="p-8">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
            Sign up
          </DialogTitle>
        </DialogHeader>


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