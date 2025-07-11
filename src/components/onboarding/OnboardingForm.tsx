
import React from 'react';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';
import AnimatedTextField from './AnimatedTextField';
import CountryCodeSelect from './CountryCodeSelect';

interface FormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  countryCode: string;
}

interface OnboardingFormProps {
  formData: FormData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelectChange: (name: string, value: string) => void;
  onConfirmDetails: () => void;
  isSubmitting?: boolean;
}

const OnboardingForm: React.FC<OnboardingFormProps> = ({
  formData,
  onInputChange,
  onSelectChange,
  onConfirmDetails,
  isSubmitting = false,
}) => {
  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidPhoneNumber = (phone: string) => /^\+?[\d\s\-\(\)]{10,}$/.test(phone.replace(/\s/g, ''));

  const isFormValid = () =>
    formData.fullName.trim().length >= 2 &&
    isValidEmail(formData.email) &&
    isValidPhoneNumber(formData.phoneNumber) &&
    formData.countryCode;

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
    <div className="w-full max-w-lg space-y-8">
      {/* Welcome Animation */}
      <div className="text-center mb-8 animate-fade-in">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome aboard! ✨</h2>
        <p className="text-gray-600">Let's get to know you better</p>
      </div>

      {/* Full Name Field */}
      <div className="animate-slide-in-right" style={{ animationDelay: '0.1s' }}>
        <AnimatedTextField
          id="fullName"
          name="fullName"
          type="text"
          value={formData.fullName}
          onChange={onInputChange}
          disabled={isSubmitting}
          placeholder="Full Name"
          label="Full Name *"
          error={getFieldError('fullName')}
        />
      </div>

      {/* Email Field */}
      <div className="animate-slide-in-right" style={{ animationDelay: '0.2s' }}>
        <AnimatedTextField
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={onInputChange}
          disabled={isSubmitting}
          placeholder="Email"
          label="Email Address *"
          error={getFieldError('email')}
        />
      </div>

      {/* Phone Number Field */}
      <div className="animate-slide-in-right" style={{ animationDelay: '0.3s' }}>
        <div className="relative w-full">
          <div className="flex">
            <CountryCodeSelect
              value={formData.countryCode}
              onValueChange={(value) => onSelectChange('countryCode', value)}
              disabled={isSubmitting}
              error={!!getFieldError('phoneNumber')}
            />
            
            <div className="relative flex-1">
              <input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={onInputChange}
                disabled={isSubmitting}
                placeholder=""
                className="peer w-full h-16 px-4 pt-6 pb-2 border-2 border-l-0 rounded-r-xl text-base bg-white/90 backdrop-blur-sm
                  transition-all duration-300 ease-in-out focus:outline-none focus:ring-0 placeholder-transparent
                  border-gray-200 focus:border-blue-400 focus:shadow-lg focus:shadow-blue-100/50 focus:bg-white
                  hover:border-gray-300 hover:shadow-md transform hover:scale-[1.02] focus:scale-[1.02]"
              />
              <label
                htmlFor="phoneNumber"
                className="absolute left-4 top-2 text-sm text-gray-500 transition-all duration-300 ease-in-out
                  peer-placeholder-shown:top-5 peer-placeholder-shown:text-base
                  peer-focus:top-2 peer-focus:text-sm peer-focus:text-blue-500 flex items-center gap-2"
              >
                <Globe className="w-4 h-4" />
                Phone Number *
              </label>
            </div>
          </div>
          {getFieldError('phoneNumber') && (
            <div className="mt-2 px-1">
              <p className="text-red-500 text-sm animate-fade-in flex items-center gap-2">
                <span className="w-1 h-1 bg-red-500 rounded-full animate-pulse" />
                {getFieldError('phoneNumber')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <div className="animate-slide-in-right" style={{ animationDelay: '0.4s' }}>
        <Button
          onClick={onConfirmDetails}
          disabled={isSubmitting || !isFormValid()}
          className={`w-full h-16 font-semibold text-lg rounded-xl transition-all duration-300 
            shadow-lg hover:shadow-xl disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]
            ${isFormValid() && !isSubmitting
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
              <span className="animate-pulse">Saving your details...</span>
            </div>
          ) : (
            <span className="flex items-center justify-center gap-2">
              ✨ Confirm Details
            </span>
          )}
        </Button>
      </div>

      {/* Form Validation Message */}
      {!isFormValid() && (formData.fullName || formData.email || formData.phoneNumber) && (
        <div className="animate-fade-in">
          <p className="text-gray-600 text-sm text-center bg-blue-50 rounded-lg p-3 border border-blue-200">
            💡 Please fill out all required fields correctly to continue
          </p>
        </div>
      )}
    </div>
  );
};

export default OnboardingForm;
