import React, { useState } from 'react';
import { Check } from 'lucide-react';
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

const roles = [
  {
    id: 'founder',
    title: 'Founder',
    description: 'Build and lead your venture',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
      </svg>
    ),
    color: 'blue-500',
    hoverColor: 'blue-400',
  },
  {
    id: 'cofounder',
    title: 'Co-Founder',
    description: 'Join a venture you believe in',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zm4 18v-6h2.5l-2.54-7.63A1.5 1.5 0 0 0 18.54 7h-2.08A1.5 1.5 0 0 0 15.04 8.37L12.5 16H15v6h5zM12.5 11.5c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5S11 9.17 11 10s.67 1.5 1.5 1.5zm0 1c-2.5 0-4.5 2-4.5 4.5V22h9v-5.5c0-2.5-2-4.5-4.5-4.5z"/>
      </svg>
    ),
    color: 'emerald-500',
    hoverColor: 'emerald-400',
  },
  {
    id: 'investor',
    title: 'Investor',
    description: 'Discover and back ventures',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/>
      </svg>
    ),
    color: 'purple-500',
    hoverColor: 'purple-400',
  },
];

export const SignupModal: React.FC<SignupModalProps> = ({ onClose, onSwitchToSignIn }) => {
  const [selectedRole, setSelectedRole] = useState<string>('');

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
    // Store selected role in localStorage for later use
    localStorage.setItem('selectedRole', roleId);
  };

  return (
    <DialogContent className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
      <div className="p-8">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
            Sign up
          </DialogTitle>
        </DialogHeader>

        <SocialAuthButtons />
        <SignupForm onSubmitSuccess={onClose} onSwitchToSignIn={onSwitchToSignIn} />

        {/* Role Selection Section */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-600 mb-4 text-center">
            Choose your role to get started
          </label>
          
          <div className="flex justify-center gap-4 flex-wrap">
            {roles.map((role) => {
              const isSelected = selectedRole === role.id;
              return (
                <div
                  key={role.id}
                  onClick={() => handleRoleSelect(role.id)}
                  className={`relative w-28 p-3 rounded-lg bg-white border transition-all flex flex-col items-center cursor-pointer ${
                    isSelected
                      ? `border-${role.color} shadow-lg ring-2 ring-${role.color}/20`
                      : `border-gray-200 hover:border-${role.hoverColor} hover:shadow-md`
                  }`}
                >
                  {/* Selection indicator */}
                  {isSelected && (
                    <div className={`absolute -top-2 -right-2 w-6 h-6 bg-${role.color} rounded-full flex items-center justify-center shadow-lg`}>
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                  
                  <div className={`w-10 h-10 rounded-md flex items-center justify-center mb-2 ${
                    isSelected 
                      ? `bg-${role.color} text-white` 
                      : `bg-${role.color}/10 text-${role.color}`
                  }`}>
                    {role.icon}
                  </div>
                  <p className="text-sm font-medium text-gray-800 text-center">{role.title}</p>
                </div>
              );
            })}
          </div>
        </div>
        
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