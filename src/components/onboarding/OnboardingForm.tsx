import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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
  const countryCodes = [
    { code: '+1', country: 'US', flag: '🇺🇸' },
    { code: '+91', country: 'IN', flag: '🇮🇳' },
    { code: '+44', country: 'GB', flag: '🇬🇧' },
    { code: '+81', country: 'JP', flag: '🇯🇵' },
    { code: '+61', country: 'AU', flag: '🇦🇺' },
    { code: '+86', country: 'CN', flag: '🇨🇳' },
    { code: '+49', country: 'DE', flag: '🇩🇪' },
    { code: '+33', country: 'FR', flag: '🇫🇷' },
    { code: '+7', country: 'RU', flag: '🇷🇺' },
    { code: '+971', country: 'AE', flag: '🇦🇪' },
    { code: '+92', country: 'PK', flag: '🇵🇰' },
    { code: '+880', country: 'BD', flag: '🇧🇩' },
    { code: '+34', country: 'ES', flag: '🇪🇸' },
    { code: '+351', country: 'PT', flag: '🇵🇹' },
    { code: '+47', country: 'NO', flag: '🇳🇴' },
    { code: '+46', country: 'SE', flag: '🇸🇪' },
    { code: '+41', country: 'CH', flag: '🇨🇭' },
    { code: '+31', country: 'NL', flag: '🇳🇱' },
    { code: '+48', country: 'PL', flag: '🇵🇱' },
    { code: '+90', country: 'TR', flag: '🇹🇷' },
    { code: '+234', country: 'NG', flag: '🇳🇬' },
    { code: '+27', country: 'ZA', flag: '🇿🇦' },
    { code: '+998', country: 'UZ', flag: '🇺🇿' },
    { code: '+964', country: 'IQ', flag: '🇮🇶' },
    { code: '+20', country: 'EG', flag: '🇪🇬' },
    { code: '+66', country: 'TH', flag: '🇹🇭' },
    { code: '+63', country: 'PH', flag: '🇵🇭' },
  ];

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
    <div className="w-full max-w-lg space-y-6">
      {/* Full Name */}
      <div className="relative w-full">
        <input
          id="fullName"
          name="fullName"
          type="text"
          value={formData.fullName}
          onChange={onInputChange}
          disabled={isSubmitting}
          placeholder="Full Name"
          className={`peer w-full h-14 px-4 pt-6 pb-2 border rounded-lg text-base placeholder-transparent bg-white shadow-sm transition-all focus:outline-none focus:ring-1 ${
            getFieldError('fullName')
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
              : 'border-blue-200 focus:border-blue-500 focus:ring-blue-500'
          }`}
        />
        <label
          htmlFor="fullName"
          className="absolute left-4 top-4 text-gray-400 text-base transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-1 peer-focus:text-sm peer-focus:text-blue-500"
        >
          Full Name *
        </label>
        {getFieldError('fullName') && (
          <p className="text-red-500 text-sm mt-1">{getFieldError('fullName')}</p>
        )}
      </div>

      {/* Email */}
      <div className="relative w-full">
        <input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={onInputChange}
          disabled={isSubmitting}
          placeholder="Email"
          className={`peer w-full h-14 px-4 pt-6 pb-2 border rounded-lg text-base placeholder-transparent bg-white shadow-sm transition-all focus:outline-none focus:ring-1 ${
            getFieldError('email')
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
              : 'border-blue-200 focus:border-blue-500 focus:ring-blue-500'
          }`}
        />
        <label
          htmlFor="email"
          className="absolute left-4 top-4 text-gray-400 text-base transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-1 peer-focus:text-sm peer-focus:text-blue-500"
        >
          Email *
        </label>
        {getFieldError('email') && (
          <p className="text-red-500 text-sm mt-1">{getFieldError('email')}</p>
        )}
      </div>

      {/* Phone Number */}
      <div className="relative w-full">
        <div
          className={`flex border rounded-lg shadow-sm bg-white transition-colors h-14 items-center ${
            getFieldError('phoneNumber')
              ? 'border-red-300 focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500'
              : 'border-blue-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500'
          }`}
        >
          {/* Country Code */}
          <div className="flex-shrink-0">
            <Select
              value={formData.countryCode || '+1'}
              onValueChange={(value) => onSelectChange('countryCode', value)}
              disabled={isSubmitting}
            >
              <SelectTrigger className="h-14 w-20 border-0 rounded-l-lg rounded-r-none bg-gray-50 hover:bg-gray-100 focus:ring-1 focus:ring-offset-0 border-r border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-lg">
                    {countryCodes.find((c) => c.code === (formData.countryCode || '+1'))?.flag || '🇺🇸'}
                  </span>
                </div>
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 shadow-lg max-h-60 overflow-y-auto">
                {countryCodes.map((country) => (
                  <SelectItem
                    key={`${country.code}-${country.country}`}
                    value={country.code}
                    className="hover:bg-gray-50 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{country.flag}</span>
                      <span className="text-sm font-medium">{country.code}</span>
                      <span className="text-xs text-gray-500">{country.country}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Phone Input */}
          <div className="relative w-full">
            <input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              value={formData.phoneNumber}
              onChange={onInputChange}
              disabled={isSubmitting}
              placeholder="Phone Number"
              className="peer w-full h-14 px-4 pt-6 pb-2 border-0 rounded-l-none rounded-r-lg placeholder-transparent focus:outline-none focus:ring-0 text-base"
            />
            <label
              htmlFor="phoneNumber"
              className="absolute left-4 top-4 text-gray-400 text-base transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-1 peer-focus:text-sm peer-focus:text-blue-500"
            >
              Phone Number *
            </label>
          </div>
        </div>
        {getFieldError('phoneNumber') && (
          <p className="text-red-500 text-sm mt-1">{getFieldError('phoneNumber')}</p>
        )}
      </div>

      {/* Confirm Button */}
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

      {!isFormValid() &&
        (formData.fullName || formData.email || formData.phoneNumber) && (
          <p className="text-gray-600 text-sm text-center">
            Please fill out all required fields correctly to continue
          </p>
        )}
    </div>
  );
};

export default OnboardingForm;
