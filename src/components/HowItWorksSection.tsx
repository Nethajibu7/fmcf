import React from 'react';

interface StepProps {
  title: string;
  description: string;
  position: 'left' | 'right';
  className: string;
}

const Step: React.FC<StepProps> = ({ title, description, position, className }) => {
  const textAlign = position === 'right' ? 'text-right' : '';
  
  return (
    <div className={`absolute z-0 w-[378px] max-w-full tracking-[-0.5px] ${textAlign} ${className}`}>
      <h3 className="text-[#F7F5F6] text-[32px] font-semibold leading-none">
        {title}
      </h3>
      <p className="text-[#787878] text-lg font-normal leading-7 mt-2">
        {description}
      </p>
    </div>
  );
};

export const HowItWorksSection: React.FC = () => {
  return (
    <section className="relative flex w-full flex-col bg-[#1C1C1C] pt-32 pb-[1173px] px-2.5 max-md:max-w-full max-md:py-[100px]">
      <h2 className="text-[#F7F5F6] self-stretch z-0 w-full gap-2.5 text-[64px] font-semibold text-center tracking-[-3px] leading-loose p-2.5 max-md:text-[40px] max-md:max-w-full">
        How it works
      </h2>
      
      {/* Timeline - Hidden on mobile */}
      <div className="absolute z-0 w-14 overflow-hidden -translate-x-2/4 translate-y-[0%] left-2/4 bottom-[148px] max-md:hidden">
        <div className="rounded absolute z-0 flex min-h-[908px] w-1 gap-2.5 h-[908px] bg-[#787878] right-[25px] bottom-0">
          <div className="rounded flex min-h-[34px] w-1" />
        </div>
        <div className="items-center absolute z-0 flex min-h-14 w-14 gap-2.5 h-14 -translate-x-2/4 translate-y-[0%] bg-[#787878] rounded-[28px] left-2/4 top-[65px]" />
        <div className="items-center absolute z-0 flex min-h-14 w-14 gap-2.5 h-14 -translate-x-2/4 -translate-y-2/4 bg-[#787878] rounded-[28px] left-2/4 top-2/4" />
        <div className="items-center absolute z-0 flex min-h-14 w-14 gap-2.5 h-14 bg-[#787878] rounded-[28px] right-0 bottom-[65px]" />
      </div>
      
      {/* Steps */}
      <Step
        title="Create Your Profile"
        description="Tell us what you're building, and what kind of co-builder or business you're after. Set Your Preferences."
        position="left"
        className="right-[264px] top-[393px]"
      />
      
      <Step
        title="Get Matched"
        description={"Swipe on co-builders/ businesses we've filtered for you. No more awkward \"getting to know you\" small talk. We'll send you startups that align with your investment style."}
        position="right"
        className="left-[264px] bottom-[461px]"
      />
      
      <Step
        title="Start Building"
        description="Once you're matched, get the deets, swipe, chat, and make your move when you're ready."
        position="left"
        className="right-[264px] bottom-[156px]"
      />
    </section>
  );
};
