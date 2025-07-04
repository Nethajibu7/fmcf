import React from 'react';

interface BenefitProps {
  title: string;
  description: string;
  className: string;
}

const Benefit: React.FC<BenefitProps> = ({ title, description, className }) => {
  return (
    <div className={`absolute z-0 w-[378px] max-w-full tracking-[-0.5px] ${className}`}>
      <h3 className="text-[#1C1C1C] text-[32px] font-semibold leading-none">
        {title}
      </h3>
      <p className="text-[#787878] text-lg font-normal leading-7 mt-2">
        {description}
      </p>
    </div>
  );
};

export const WhyChooseSection: React.FC = () => {
  return (
    <section className="bg-white relative flex w-full flex-col tracking-[-0.5px] pt-32 pb-[1099px] px-32 max-md:max-w-full max-md:px-5 max-md:py-[100px]">
      <img
        src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/d634730e9c192afefc41aa3a6538d435b0a01cc3?placeholderIfAbsent=true"
        className="aspect-[1.06] object-contain w-[1440px] absolute z-0 h-[1355px] right-0 bottom-0 max-md:max-w-full"
        alt="Background decoration"
      />
      
      <h2 className="text-[#1C1C1C] text-center text-[64px] font-semibold leading-[81px] tracking-[-3px] bg-clip-text self-center z-0 w-[548px] max-md:max-w-full max-md:text-[40px] max-md:leading-[56px]">
        Why Choose FindMyCofounder?
      </h2>
      
      <Benefit
        title="Smart Matchmaking"
        description="We use an advanced algorithm to connect you with the right people and businesses based on skills, goals, and preferences."
        className="left-[358px] top-[427px]"
      />
      
      <Benefit
  title="Easy Collaboration"
  description="Once you're matched, our built-in tools make connecting, collaborating, and growing your business or investments a breeze."
  className="right-[272px] bottom-[489px]"
  icon={
    // Easy Collaboration SVG
    <svg xmlns="http://www.w3.org/2000/svg" width="55" height="40" viewBox="0 0 55 40" fill="none">
      <path d="M54.8627 17.2236L48.4995 1.50217C48.3043 1.01856 47.9395 0.64525 ..." fill="url(#paint0_linear_145_128)" />
      <defs>
        <linearGradient id="paint0_linear_145_128" x1="41.5014" y1="20.0237" x2="50.4062" y2="20.0237" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8AACF5" />
          <stop offset="1" stopColor="#497AF9" />
        </linearGradient>
      </defs>
    </svg>
  }
/>
      
      <Benefit
        title="Privacy & Security"
        description="We take your privacy seriously, your info is protected while you make the connections that count."
        className="left-[358px] bottom-[175px]"
      />
    </section>
  );
};
