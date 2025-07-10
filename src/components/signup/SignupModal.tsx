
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
  const handleFormSuccess = () => {
    console.log('Signup successful, closing modal');
    onClose();
  };

  const handleSwitchToSignIn = () => {
    console.log('Switching to sign-in modal');
    if (onSwitchToSignIn) {
      onSwitchToSignIn();
    }
  };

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
        <SignupForm 
          onSubmitSuccess={handleFormSuccess} 
          onSwitchToSignIn={handleSwitchToSignIn} 
        />
      </div>
    </DialogContent>
  );
};
