
import { useState } from 'react';

export const useAuthModal = () => {
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [isRoleSelectionOpen, setIsRoleSelectionOpen] = useState(false);

  const openSignIn = () => {
    setIsSignInOpen(true);
    setIsSignUpOpen(false);
  };

  const openSignUp = () => {
    setIsSignUpOpen(true);
    setIsSignInOpen(false);
    setIsRoleSelectionOpen(false);
  };

  const openRoleSelection = () => {
    setIsRoleSelectionOpen(true);
    setIsSignInOpen(false);
    setIsSignUpOpen(false);
  };

  const closeModals = () => {
    setIsSignInOpen(false);
    setIsSignUpOpen(false);
    setIsRoleSelectionOpen(false);
  };

  const switchToSignUp = () => {
    setIsSignInOpen(false);
    setIsSignUpOpen(true);
  };

  const switchToSignIn = () => {
    setIsSignUpOpen(false);
    setIsSignInOpen(true);
  };

  return {
    isSignInOpen,
    isSignUpOpen,
    isRoleSelectionOpen,
    openSignIn,
    openSignUp,
    openRoleSelection,
    closeModals,
    switchToSignUp,
    switchToSignIn,
  };
};
