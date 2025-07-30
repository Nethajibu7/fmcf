
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { SignupModal } from './signup/SignupModal';
import { SignupHero } from './signup/SignupHero';

interface SignupSectionProps {
  isModalOpen?: boolean;
  onModalOpenChange?: (open: boolean) => void;
  showTriggerButton?: boolean;
}

export const SignupSection: React.FC<SignupSectionProps> = ({ 
  isModalOpen, 
  onModalOpenChange, 
  showTriggerButton = true 
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);

  // Use external state if provided, otherwise use internal state
  const isOpen = isModalOpen !== undefined ? isModalOpen : internalIsOpen;
  const setIsOpen = onModalOpenChange || setInternalIsOpen;

  // This component is no longer used for the modal since role selection comes first
  const modalContent = null;

  if (!showTriggerButton) {
    return null; // No longer needed since role selection happens first
  }

  return (
    <section className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen flex items-center justify-center p-4">
      <SignupHero />
      
      {/* This component is no longer used since role selection happens in Index page */}
      <Button 
        size="lg"
        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-lg font-medium rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 absolute"
        onClick={() => setIsOpen(true)}
      >
        Sign up for free
      </Button>
    </section>
  );
};
