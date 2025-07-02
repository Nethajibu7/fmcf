
import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

interface OnboardingNavigationProps {
  currentStep: number;
  onPrevious: () => void;
  onNext: () => void;
  onRestart: () => void;
}

const OnboardingNavigation: React.FC<OnboardingNavigationProps> = ({
  currentStep,
  onPrevious,
  onNext,
  onRestart
}) => {
  return (
    // <div className="flex justify-between items-center w-full max-w-lg mt-16">
    //   <button
    //     onClick={onPrevious}
    //     className="flex items-center justify-center w-12 h-12 bg-white hover:bg-gray-50 rounded-full transition-all duration-200 shadow-md border border-gray-200"
    //     disabled={currentStep === 1}
    //   >
    //     <ChevronLeft className="w-5 h-5 text-gray-600" />
    //   </button>
      
    //   <button
    //     onClick={onRestart}
    //     className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
    //   >
    //     <RotateCcw className="w-4 h-4" />
    //     Restart
    //   </button>
      
    //   <button
    //     onClick={onNext}
    //     className="flex items-center justify-center w-12 h-12 bg-white hover:bg-gray-50 rounded-full transition-all duration-200 shadow-md border border-gray-200"
    //     disabled={currentStep === 3}
    //   >
    //     <ChevronRight className="w-5 h-5 text-gray-600" />
    //   </button>
    // </div>
  );
};

export default OnboardingNavigation;
