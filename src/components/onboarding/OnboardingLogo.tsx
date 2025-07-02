
import React from 'react';

const OnboardingLogo: React.FC = () => {
  return (
    <div className="mb-16">
      <div className="flex items-center justify-center">
        <span className="text-4xl font-semibold text-gray-900">FindMy</span>
        <div className="relative mx-1">
          <span className="text-4xl font-semibold text-blue-600">Co</span>
          {/* Human icons representing "Co" */}
          <div className="absolute -top-1 left-6 flex space-x-1">
            <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
          </div>
        </div>
        <span className="text-4xl font-semibold text-gray-900">under</span>
      </div>
    </div>
  );
};

export default OnboardingLogo;
