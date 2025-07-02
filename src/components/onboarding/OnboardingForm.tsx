
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface FormData {
  fullName: string;
  email: string;
  phoneNumber: string;
}

interface OnboardingFormProps {
  formData: FormData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onConfirmDetails: () => void;
}

const OnboardingForm: React.FC<OnboardingFormProps> = ({ 
  formData, 
  onInputChange, 
  onConfirmDetails 
}) => {
  return (
    <div className="w-full max-w-lg space-y-6">
      {/* Form Fields */}
      <div className="space-y-4">
        <div>
          <Input
            name="fullName"
            type="text"
            placeholder="Full name"
            value={formData.fullName}
            onChange={onInputChange}
            className="w-full h-14 px-4 border border-blue-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base placeholder:text-gray-400 bg-white shadow-sm"
          />
        </div>
        
        <div>
          <Input
            name="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={onInputChange}
            className="w-full h-14 px-4 border border-blue-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base placeholder:text-gray-400 bg-white shadow-sm"
          />
        </div>
        
        <div>
          <Input
            name="phoneNumber"
            type="tel"
            placeholder="Phone number"
            value={formData.phoneNumber}
            onChange={onInputChange}
            className="w-full h-14 px-4 border border-blue-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base placeholder:text-gray-400 bg-white shadow-sm"
          />
        </div>
      </div>

      {/* Confirm Details Button */}
      <Button
        onClick={onConfirmDetails}
        className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
      >
        Confirm Details
      </Button>
    </div>
  );
};

export default OnboardingForm;
