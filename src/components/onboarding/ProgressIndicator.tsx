
import React from 'react';

interface Step {
  number: number;
  title: string;
  completed: boolean;
}

interface ProgressIndicatorProps {
  currentStep: number;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ currentStep }) => {
  const steps: Step[] = [
    { number: 1, title: "Let's get started", completed: true },
    { number: 2, title: "Tell us who you are", completed: false },
    { number: 3, title: "Select your role", completed: false }
  ];

  return (
    <div className="mb-16">
      <div className="flex items-center space-x-8">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center">
            {/* <div className="flex flex-row items-center"> */}
              <div className="flex flex-row items-center gap-[15px]">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                step.completed 
                  ? 'bg-green-500 border-green-500 text-white' 
                  : step.number === currentStep
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-gray-300 text-gray-400'
              }`}>
                {step.completed ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className="text-xs font-semibold">{step.number}</span>
                )}
              </div>
              <span className={`text-sm font-medium ${
                step.number === currentStep ? 'text-blue-600' : 'text-gray-500'
              }`}>
                {step.title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={ w-[10rem] h-[3px] mx-6 ${
                step.completed ? 'bg-blue-600' : 'bg-gray-300'
              }`}></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProgressIndicator;
