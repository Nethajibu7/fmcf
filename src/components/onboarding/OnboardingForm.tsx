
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
  // Validation functions
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidPhoneNumber = (phone: string) => {
    // Allow various phone number formats (at least 10 digits)
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  const isFormValid = () => {
    return (
      formData.fullName.trim().length >= 2 &&
      isValidEmail(formData.email) &&
      isValidPhoneNumber(formData.phoneNumber)
    );
  };

  const getFieldError = (field: keyof FormData) => {
    if (!formData[field]) return null;
    
    switch (field) {
      case 'fullName':
        return formData.fullName.trim().length < 2 ? 'Full name must be at least 2 characters' : null;
      case 'email':
        return !isValidEmail(formData.email) ? 'Please enter a valid email address' : null;
      case 'phoneNumber':
        return !isValidPhoneNumber(formData.phoneNumber) ? 'Please enter a valid phone number' : null;
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-lg space-y-6">
      {/* Form Fields */}
      <div className="space-y-4">
        <div>
          <Input
            name="fullName"
            type="text"
            placeholder="Full name *"
            value={formData.fullName}
            onChange={onInputChange}
            disabled={isSubmitting}
            className={`w-full h-14 px-4 border rounded-lg focus:ring-1 text-base placeholder:text-gray-400 bg-white shadow-sm transition-colors ${
              getFieldError('fullName') 
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                : 'border-blue-200 focus:border-blue-500 focus:ring-blue-500'
            }`}
          />
          {getFieldError('fullName') && (
            <p className="text-red-500 text-sm mt-1">{getFieldError('fullName')}</p>
          )}
        </div>
        
        <div>
          <Input
            name="email"
            type="email"
            placeholder="Email *"
            value={formData.email}
            onChange={onInputChange}
            disabled={isSubmitting}
            className={`w-full h-14 px-4 border rounded-lg focus:ring-1 text-base placeholder:text-gray-400 bg-white shadow-sm transition-colors ${
              getFieldError('email') 
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                : 'border-blue-200 focus:border-blue-500 focus:ring-blue-500'
            }`}
          />
          {getFieldError('email') && (
            <p className="text-red-500 text-sm mt-1">{getFieldError('email')}</p>
          )}
        </div>
        
        <div>
          <Input
            name="phoneNumber"
            type="tel"
            placeholder="Phone number *"
            value={formData.phoneNumber}
            onChange={onInputChange}
            disabled={isSubmitting}
            className={`w-full h-14 px-4 border rounded-lg focus:ring-1 text-base placeholder:text-gray-400 bg-white shadow-sm transition-colors ${
              getFieldError('phoneNumber') 
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                : 'border-blue-200 focus:border-blue-500 focus:ring-blue-500'
            }`}
          />
          {getFieldError('phoneNumber') && (
            <p className="text-red-500 text-sm mt-1">{getFieldError('phoneNumber')}</p>
          )}
        </div>
      </div>

      {/* Confirm Details Button */}
      <Button
        onClick={onConfirmDetails}
        disabled={isSubmitting || !isFormValid()}
        className={`w-full h-14 font-semibold text-lg rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:cursor-not-allowed ${
          isFormValid() && !isSubmitting
            ? 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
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
      
      {!isFormValid() && (formData.fullName || formData.email || formData.phoneNumber) && (
        <p className="text-gray-600 text-sm text-center">
          Please fill out all required fields correctly to continue
        </p>
      )}
    </div>
  );
};

export default OnboardingForm;
