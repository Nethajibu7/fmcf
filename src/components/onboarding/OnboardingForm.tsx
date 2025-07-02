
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
  isSubmitting?: boolean;
}

const OnboardingForm: React.FC<OnboardingFormProps> = ({ 
  formData, 
  onInputChange, 
  onConfirmDetails,
  isSubmitting = false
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
            disabled={isSubmitting}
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
            disabled={isSubmitting}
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
            disabled={isSubmitting}
            className="w-full h-14 px-4 border border-blue-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base placeholder:text-gray-400 bg-white shadow-sm"
          />
        </div>
      </div>

      {/* Confirm Details Button */}
      <Button
        onClick={onConfirmDetails}
        disabled={isSubmitting}
        className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            Saving...
          </div>
        ) : (
          'Confirm Details'
        )}
      </Button>
    </div>
  );
};

export default OnboardingForm;
