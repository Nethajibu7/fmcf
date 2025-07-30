
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { RoleSelectionPopup } from '@/components/auth/RoleSelectionPopup';

interface HeaderProps {
  onSignupClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSignupClick }) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [isRoleSelectionOpen, setIsRoleSelectionOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
  };

  const handleAuthClick = () => {
    if (onSignupClick) {
      onSignupClick();
    } else {
      navigate('/auth');
    }
  };

  const handleJoinNow = () => {
    setIsRoleSelectionOpen(true);
  };

  const handleRoleSelect = (role: 'founder' | 'cofounder' | 'investor') => {
    setIsRoleSelectionOpen(false);
    // Handle role selection logic here
    navigate('/auth');
  };

  const handleJoinNowClick = () => {
    if (onSignupClick) {
      onSignupClick();
    } else {
      navigate('/auth');
    }
  };

  return (
    <header className="relative z-10 w-full max-w-7xl mx-auto">
      <nav className="flex items-center justify-between gap-4 sm:gap-6 md:gap-8 text-sm leading-6 flex-wrap">
        {/* Logo */}
        <img
          src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/a034ec208fdcb1a821186f9e43952c9251480962?placeholderIfAbsent=true"
          className="aspect-[8.4] object-contain w-32 sm:w-40 md:w-48 lg:w-[202px] shrink-0"
          alt="FindMyCofounder Logo"
        />
        
        {/* Navigation Links - Hidden on mobile, shown on larger screens */}
        <div className="hidden lg:flex items-center gap-4 xl:gap-8 text-white font-normal tracking-[-0.09px] flex-1 justify-center max-w-2xl">
          <a href="#ideas" className="hover:opacity-80 transition-opacity whitespace-nowrap">
            For Ideas
          </a>
          <a href="#partners" className="hover:opacity-80 transition-opacity whitespace-nowrap">
            For Partners
          </a>
          <a href="#about" className="hover:opacity-80 transition-opacity whitespace-nowrap">
            About
          </a>
          <a href="#success" className="hover:opacity-80 transition-opacity whitespace-nowrap">
            Success Stories
          </a>
          <a href="#pricing" className="hover:opacity-80 transition-opacity whitespace-nowrap">
            Pricing
          </a>
        </div>
        
        {/* Auth Buttons */}
        <div className="flex items-center gap-2 font-medium tracking-[-0.18px] shrink-0">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-white text-xs sm:text-sm">
                Welcome, {user.email}
              </span>
              <Button
                onClick={handleSignOut}
                className="rounded bg-[#F7F5F6] gap-2.5 text-[#1C1C1C] px-3 sm:px-4 py-2 text-xs sm:text-sm hover:bg-opacity-90 transition-all"
              >
                Sign out
              </Button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <button 
                onClick={handleJoinNowClick}
                className="rounded bg-[#1C1C1C] gap-2.5 text-[#F7F5F6] px-3 sm:px-4 py-2 text-xs sm:text-sm hover:bg-opacity-90 transition-all whitespace-nowrap order-2 sm:order-1"
              >
                Join now
              </button>
              <button 
                onClick={handleJoinNow}
                className="rounded bg-[#F7F5F6] gap-2.5 text-[#1C1C1C] px-3 sm:px-4 py-2 text-xs sm:text-sm hover:bg-opacity-90 transition-all whitespace-nowrap order-1 sm:order-2"
              >
                Sign up for free
              </button>
               <Dialog open={isRoleSelectionOpen} onOpenChange={setIsRoleSelectionOpen}>
            <RoleSelectionPopup 
              onRoleSelect={handleRoleSelect}
              onClose={() => setIsRoleSelectionOpen(false)}
            />
          </Dialog>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};
