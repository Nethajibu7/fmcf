import React, { useEffect, useRef, useState } from 'react';
import { User, Users, Rocket } from 'lucide-react';

interface StepProps {
  icon: React.ElementType;
  title: string;
  description: string;
  position: 'left' | 'right';
  isVisible: boolean;
  stepNumber: number;
}

const Step: React.FC<StepProps> = ({ icon: Icon, title, description, position, isVisible, stepNumber }) => {
  const isLeft = position === 'left';
  
  return (
    // <div className={`flex items-center gap-8 lg:gap-16 mb-24 lg:mb-32 ${isLeft ? 'flex-row' : 'flex-row-reverse'} max-lg:flex-col max-lg:text-center max-lg:gap-6`}>
    <div className={`flex items-center gap-[5.5rem] lg:gap-custom-gap mb-24 lg:mb-32 ${isLeft ? 'flex-row' : 'flex-row-reverse'} max-lg:flex-col max-lg:text-center max-lg:gap-6`}>
      {/* Content */}
      <div className={`flex-1 max-w-sm xl:max-w-md ${isLeft ? 'text-right max-lg:text-center' : 'text-left max-lg:text-center'} transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : `opacity-0 translate-y-8`}`}>
        <h3 className="text-white text-2xl lg:text-3xl xl:text-[32px] font-bold leading-tight mb-4 tracking-tight">
          {title}
        </h3>
        <p className="text-gray-300 text-base lg:text-lg font-normal leading-relaxed tracking-wide">
          {description}
        </p>
      </div>
      
      {/* Icon Circle - Always centered */}
      <div className="relative z-10 flex-shrink-0">
        <div 
          className={`
            w-16 h-16 lg:w-20 lg:h-20 rounded-full border-2 flex items-center justify-center transition-all duration-700 ease-out
            ${isVisible 
              ? 'bg-blue-600 border-blue-500 scale-100 shadow-xl shadow-blue-500/30' 
              : 'bg-gray-800 border-gray-600 scale-95'
            }
          `}
        >
          <Icon 
            size={24} 
            className={`lg:w-7 lg:h-7 transition-all duration-500 ${
              isVisible ? 'text-white' : 'text-gray-400'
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
  const [visibleSteps, setVisibleSteps] = useState<boolean[]>([false, false, false]);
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
      const sectionStart = sectionTop - windowHeight * 0.7;
      const sectionEnd = sectionTop + sectionHeight - windowHeight * 0.3;

      if (scrollY >= sectionStart && scrollY <= sectionEnd) {
        // Calculate progress through the section (0 to 1)
        const progress = Math.min(Math.max((scrollY - sectionStart) / (sectionEnd - sectionStart), 0), 1);
        
        // Update timeline progress
        setTimelineProgress(progress);
        
        // Update visible steps based on progress - more granular control
        const newVisibleSteps = [false, false, false];
        if (progress > 0.15) newVisibleSteps[0] = true;
        if (progress > 0.45) newVisibleSteps[1] = true;
        if (progress > 0.75) newVisibleSteps[2] = true;
        
        setVisibleSteps(newVisibleSteps);
      } else if (scrollY < sectionStart) {
        setVisibleSteps([false, false, false]);
        setTimelineProgress(0);
      } else if (scrollY > sectionEnd) {
        setVisibleSteps([true, true, true]);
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
      className="relative flex w-full flex-col bg-gray-900 pt-20 pb-20 lg:pt-32 lg:pb-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto w-full">
        <h2 className="text-white text-4xl lg:text-5xl xl:text-6xl font-bold text-center tracking-tight leading-tight mb-16 lg:mb-24">
          How it works
        </h2>
        
        <div className="relative max-w-6xl mx-auto">
          {/* Timeline Line - Hidden on mobile */}
          <div 
            ref={timelineRef}
            className="absolute left-1/2 transform -translate-x-1/2 w-0.5 bg-gray-700 max-lg:hidden"
            style={{ height: `${(steps.length - 1) * 160 + 80}px`, top: '40px' }}
          >
            {/* Animated Blue Line */}
            <div 
              className="absolute top-0 left-0 w-full bg-gradient-to-b from-blue-500 to-blue-600 transition-all duration-700 ease-out"
              style={{ 
                height: `${timelineProgress * 100}%`,
                boxShadow: '0 0 20px rgba(59, 130, 246, 0.4)'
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
                isVisible={visibleSteps[index]}
                stepNumber={index + 1}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};