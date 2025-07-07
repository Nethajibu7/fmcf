
import React, { useEffect, useRef, useState } from 'react';
import { User, Users, Rocket } from 'lucide-react';

interface StepProps {
  icon: React.ElementType;
  title: string;
  description: string;
  position: 'left' | 'right';
  isActive: boolean;
  stepNumber: number;
}

const Step: React.FC<StepProps> = ({ icon: Icon, title, description, position, isActive, stepNumber }) => {
  const isLeft = position === 'left';
  
  return (
    <div className={`flex items-center gap-8 lg:gap-16 mb-24 lg:mb-32 ${isLeft ? 'flex-row' : 'flex-row-reverse'} max-lg:flex-col max-lg:text-center max-lg:gap-6`}>
    {/* <div className={`flex items-center gap-11 mb-32 ${isLeft ? 'flex-row' : 'flex-row-reverse'} max-md:fl
    <div className={`flex items-center gap-11 mb-32 ${isLeft ? 'flex-row' : 'flex-row-reverse'} max-md:flex-col max-md:text-center max-md:gap-6`}> */}
      {/* Content */}
      <div className={`flex-1 max-w-md ${isLeft ? 'text-right' : 'text-left'} max-md:text-center transition-all duration-700 ${isActive ? 'opacity-100 translate-x-0' : `opacity-0 ${isLeft ? 'translate-x-8' : '-translate-x-8'}`}`}>
        <h3 className="text-[#F7F5F6] text-[28px] font-semibold leading-tight mb-3 max-md:text-2xl">
          {title}
        </h3>
        <p className="text-[#B0B0B0] text-base font-normal leading-6 max-md:text-sm">
          {description}
        </p>
      </div>
      
      {/* Icon Circle - Always centered */}
      <div className="relative z-10 flex-shrink-0">
        <div 
          className={`
            w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-700 ease-out
            ${isActive 
              ? 'bg-[#246BFD] border-[#246BFD] scale-110 shadow-lg shadow-blue-500/30' 
              : 'bg-[#2A2A2A] border-[#4A4A4A]'
            }
          `}
        >
          <Icon 
            size={20} 
            className={`transition-all duration-500 ${
              isActive ? 'text-white' : 'text-[#787878]'
            }`}
          />
        </div>
      </div>
    </div>
  );
};

export const HowItWorksSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(-1);
  const [timelineProgress, setTimelineProgress] = useState(0);

  const steps = [
    {
      icon: User,
      title: "Create Your Profile",
      description: "Tell us what you're building, and what kind of co-builder or business you're after. Set Your Preferences.",
      position: 'right' as const
    },
    {
      icon: Users,
      title: "Get Matched",
      description: "Swipe on co-builders/businesses we've filtered for you. No more awkward \"getting to know you\" small talk. We'll send you startups that align with your investment style.",
      position: 'left' as const
    },
    {
      icon: Rocket,
      title: "Start Building",
      description: "Once you're matched, get the deets, swipe, chat, and make your move when you're ready.",
      position: 'right' as const
    }
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current || !timelineRef.current) return;

      const section = sectionRef.current;
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;

      // Calculate if section is in view
      const sectionStart = sectionTop - windowHeight * 0.6;
      const sectionEnd = sectionTop + sectionHeight - windowHeight * 0.4;

      if (scrollY >= sectionStart && scrollY <= sectionEnd) {
        // Calculate progress through the section (0 to 1)
        const progress = Math.min(Math.max((scrollY - sectionStart) / (sectionEnd - sectionStart), 0), 1);
        
        // Update timeline progress
        setTimelineProgress(progress);
        
        // Update active step based on progress - more granular control
        if (progress < 0.2) {
          setActiveStep(-1);
        } else if (progress < 0.5) {
          setActiveStep(0);
        } else if (progress < 0.8) {
          setActiveStep(1);
        } else {
          setActiveStep(2);
        }
      } else if (scrollY < sectionStart) {
        setActiveStep(-1);
        setTimelineProgress(0);
      } else if (scrollY > sectionEnd) {
        setActiveStep(2);
        setTimelineProgress(1);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial call

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section 
      ref={sectionRef}
      className="relative flex w-full flex-col bg-[#0F0F0F] pt-24 pb-24 px-4 max-md:py-16"
    >
      <h2 className="text-[#F7F5F6] text-[48px] font-semibold text-center tracking-[-2px] leading-tight mb-20 max-md:text-[32px] max-md:mb-12">
        How it works
      </h2>
      
      <div className="relative max-w-5xl mx-auto">
        {/* Timeline Line */}
        <div 
          ref={timelineRef}
          className="absolute left-1/2 transform -translate-x-1/2 w-0.5 bg-[#2A2A2A] max-md:hidden"
          style={{ height: `${(steps.length - 1) * 128 + 48}px`, top: '24px' }}
        >
          {/* Animated Blue Line */}
          <div 
            className="absolute top-0 left-0 w-full bg-gradient-to-b from-[#246BFD] to-[#4F80FF] transition-all duration-500 ease-out"
            style={{ 
              height: `${timelineProgress * 100}%`,
              boxShadow: '0 0 15px rgba(36, 107, 253, 0.4)'
            }}
          />
        </div>

        {/* Steps */}
        <div className="relative z-10">
          {steps.map((step, index) => (
            <Step
              key={index}
              icon={step.icon}
              title={step.title}
              description={step.description}
              position={step.position}
              isActive={index <= activeStep}
              stepNumber={index + 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
