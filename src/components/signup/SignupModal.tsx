import React from 'react';
import { X } from 'lucide-react';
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
  return (
    <DialogContent className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden">
      <div className="p-8">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
            Sign up
          </DialogTitle>
          <p className="text-gray-600">Join thousands of professionals</p>
        </DialogHeader>

        <SocialAuthButtons />
        <SignupForm onSubmitSuccess={onClose} onSwitchToSignIn={onSwitchToSignIn} />
        
        {/* Switch to Sign In */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToSignIn}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </DialogContent>
  );
};