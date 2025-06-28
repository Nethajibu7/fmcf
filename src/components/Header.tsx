
import React from 'react';

interface HeaderProps {
  onSignupClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSignupClick }) => {
  return (
    <header className="relative z-10 w-full max-w-[1184px] mx-auto">
      <nav className="flex items-center gap-[40px_145px] text-sm leading-6 flex-wrap max-md:max-w-full">
        <img
          src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/a034ec208fdcb1a821186f9e43952c9251480962?placeholderIfAbsent=true"
          className="aspect-[8.4] object-contain w-[202px] self-stretch shrink-0 my-auto"
          alt="FindMyCofounder Logo"
        />
        <div className="self-stretch flex min-w-60 items-center gap-8 text-white font-normal tracking-[-0.09px] my-auto max-md:max-w-full">
          <a href="#ideas" className="self-stretch my-auto hover:opacity-80 transition-opacity">
            For Ideas
          </a>
          <a href="#partners" className="self-stretch my-auto hover:opacity-80 transition-opacity">
            For Partners
          </a>
          <a href="#about" className="self-stretch my-auto hover:opacity-80 transition-opacity">
            About
          </a>
          <a href="#success" className="self-stretch my-auto hover:opacity-80 transition-opacity">
            Success Stories
          </a>
          <a href="#pricing" className="self-stretch my-auto hover:opacity-80 transition-opacity">
            Pricing
          </a>
        </div>
        <div className="self-stretch flex items-center gap-2 font-medium tracking-[-0.18px] my-auto">
          <button className="self-stretch rounded bg-[#1C1C1C] gap-2.5 text-[#F7F5F6] my-auto px-4 py-2 hover:bg-opacity-90 transition-all">
            Join now
          </button>
          <button 
            onClick={onSignupClick}
            className="self-stretch rounded bg-[#F7F5F6] gap-2.5 text-[#1C1C1C] my-auto px-4 py-2 hover:bg-opacity-90 transition-all"
          >
            Sign up for free
          </button>
        </div>
      </nav>
    </header>
  );
};
