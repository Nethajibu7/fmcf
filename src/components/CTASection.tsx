import React from 'react';
import { useNavigate } from 'react-router-dom';

interface CTASectionProps {
  onSignupClick?: () => void;
}

export const CTASection: React.FC<CTASectionProps> = ({ onSignupClick }) => {
  const navigate = useNavigate();

  const handleAuthClick = () => {
    if (onSignupClick) {
      onSignupClick();
    } else {
      navigate('/auth');
    }
  };

  return (
    <section className="justify-center items-center relative flex min-h-[400px] sm:min-h-[500px] md:min-h-[568px] w-full flex-col bg-[#1C1C1C] overflow-hidden">
      <img
        src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/2028b4762eaf8796df0df864b7396b177aa3371a?placeholderIfAbsent=true"
        className="aspect-[2.54] object-cover w-full h-full absolute inset-0 z-0"
        alt="Background decoration"
      />
      
      <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto px-4 sm:px-8 md:px-12 lg:px-20 py-16 sm:py-20 md:py-24 lg:py-32">
        <div className="flex flex-col items-center text-[#F7F5F6] space-y-4 sm:space-y-6 md:space-y-8">
          <p className="text-[#F7F5F6] text-lg sm:text-xl md:text-2xl font-normal leading-relaxed tracking-tight sm:tracking-[-0.5px] px-2">
            FindMyCofounder is where it happens. 
          </p>
          <h2 className="text-[#F7F5F6] text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-[64px] font-semibold leading-tight tracking-tight sm:tracking-[-1px] md:tracking-[-2px] lg:tracking-[-3px] px-2">
            Ready to <span style={{ color: 'rgba(247,245,246,1)' }}>take the leap?</span>
          </h2>
        </div>
        <div className="flex items-center gap-2 text-lg sm:text-xl md:text-2xl text-[#1C1C1C] font-medium tracking-tight sm:tracking-[0px] leading-none mt-8 sm:mt-12 md:mt-12">
          <button 
            onClick={handleAuthClick}
            className="text-[#1C1C1C] rounded gap-2.5 bg-[#F7F5F6] px-6 sm:px-8 py-3 sm:py-4 hover:bg-opacity-90 transition-all min-w-[150px] sm:min-w-[100%]"
          >
            Join now
          </button>
        </div>
      </div>
    </section>
  );
};
