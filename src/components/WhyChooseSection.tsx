import React from 'react';

interface BenefitProps {
  title: string;
  description: string;
  className: string;
  icon: JSX.Element;
}

const Benefit: React.FC<BenefitProps> = ({ title, description, className, icon }) => {
  return (
    <div className={`absolute z-0 w-[378px] max-w-full tracking-[-0.5px] ${className}`}>
      <div className="flex items-start space-x-3">
        <div className="w-[51px] h-[55px]">{icon}</div>
        <div>
          <h3 className="text-[#1C1C1C] text-[32px] font-semibold leading-none">
            {title}
          </h3>
          <p className="text-[#787878] text-lg font-normal leading-7 mt-2">
            {description}
          </p>
        </div>
      </div>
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
        icon={
          // Smart Matchmaking SVG
          <svg xmlns="http://www.w3.org/2000/svg" width="51" height="45" viewBox="0 0 51 45" fill="none">
            <path d="M18.6667 21.875C24.1896 21.875 28.6667 17.4258 28.6667 11.9375C28.6667 6.44917 24.1896 2 18.6667 2C13.1439 2 8.66675 6.44917 8.66675 11.9375C8.66675 17.4258 13.1439 21.875 18.6667 21.875Z" stroke="url(#paint0_linear)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M35.3333 43.4062V35.1316C35.3333 31.4697 32.345 28.5 28.66 28.5C22.8533 28.5 14.48 28.5 8.67167 28.5C4.98667 28.5 2 31.4697 2 35.1316V43.4062" stroke="url(#paint1_linear)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M35.3333 21.8748L40.0466 26.5587L49.4749 17.1909" stroke="url(#paint2_linear)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <defs>
              <linearGradient id="paint0_linear" x1="23.7582" y1="12.0814" x2="26.9963" y2="12.0814" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8AACF5"/>
                <stop offset="1" stopColor="#497AF9"/>
              </linearGradient>
              <linearGradient id="paint1_linear" x1="27.1524" y1="36.061" x2="32.5492" y2="36.061" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8AACF5"/>
                <stop offset="1" stopColor="#497AF9"/>
              </linearGradient>
              <linearGradient id="paint2_linear" x1="46.0042" y1="21.9426" x2="48.2938" y2="21.9426" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8AACF5"/>
                <stop offset="1" stopColor="#497AF9"/>
              </linearGradient>
            </defs>
          </svg>
        }
      />

      <Benefit
        title="Easy Collaboration"
        description="Once you're matched, our built-in tools make connecting, collaborating, and growing your business or investments a breeze."
        className="right-[272px] bottom-[489px]"
        icon={
          // Easy Collaboration SVG
          <svg xmlns="http://www.w3.org/2000/svg" width="55" height="40" viewBox="0 0 55 40" fill="none">
            <path d="..." fill="url(#paint0_linear)" />
            <defs>
              <linearGradient id="paint0_linear" x1="41.5014" y1="20.0237" x2="50.4062" y2="20.0237" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8AACF5"/>
                <stop offset="1" stopColor="#497AF9"/>
              </linearGradient>
            </defs>
          </svg>
        }
      />

      <Benefit
        title="Privacy & Security"
        description="We take your privacy seriously, your info is protected while you make the connections that count."
        className="left-[358px] bottom-[175px]"
        icon={
          // Privacy & Security SVG
          <svg xmlns="http://www.w3.org/2000/svg" width="50" height="55" viewBox="0 0 50 55" fill="none">
            <path d="..." fill="url(#paint0_linear)" />
            <path d="..." fill="url(#paint1_linear)" />
            <defs>
              <linearGradient id="paint0_linear" x1="37.3718" y1="27.8982" x2="45.3905" y2="27.8982" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8AACF5"/>
                <stop offset="1" stopColor="#497AF9"/>
              </linearGradient>
              <linearGradient id="paint1_linear" x1="28.9663" y1="27.6443" x2="31.6392" y2="27.6443" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8AACF5"/>
                <stop offset="1" stopColor="#497AF9"/>
              </linearGradient>
            </defs>
          </svg>
        }
      />
    </section>
  );
};
