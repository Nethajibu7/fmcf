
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
  isSubmitting = false
}) => {
  // Enhanced country codes data with better organization
  const countryCodes = [
    { code: '+1', country: 'United States', countryCode: 'US', flag: '🇺🇸' },
    { code: '+1', country: 'Canada', countryCode: 'CA', flag: '🇨🇦' },
    { code: '+44', country: 'United Kingdom', countryCode: 'GB', flag: '🇬🇧' },
    { code: '+91', country: 'India', countryCode: 'IN', flag: '🇮🇳' },
    { code: '+81', country: 'Japan', countryCode: 'JP', flag: '🇯🇵' },
    { code: '+61', country: 'Australia', countryCode: 'AU', flag: '🇦🇺' },
    { code: '+86', country: 'China', countryCode: 'CN', flag: '🇨🇳' },
    { code: '+49', country: 'Germany', countryCode: 'DE', flag: '🇩🇪' },
    { code: '+33', country: 'France', countryCode: 'FR', flag: '🇫🇷' },
    { code: '+39', country: 'Italy', countryCode: 'IT', flag: '🇮🇹' },
    { code: '+7', country: 'Russia', countryCode: 'RU', flag: '🇷🇺' },
    { code: '+82', country: 'South Korea', countryCode: 'KR', flag: '🇰🇷' },
    { code: '+971', country: 'UAE', countryCode: 'AE', flag: '🇦🇪' },
    { code: '+966', country: 'Saudi Arabia', countryCode: 'SA', flag: '🇸🇦' },
    { code: '+92', country: 'Pakistan', countryCode: 'PK', flag: '🇵🇰' },
    { code: '+880', country: 'Bangladesh', countryCode: 'BD', flag: '🇧🇩' },
    { code: '+34', country: 'Spain', countryCode: 'ES', flag: '🇪🇸' },
    { code: '+351', country: 'Portugal', countryCode: 'PT', flag: '🇵🇹' },
    { code: '+47', country: 'Norway', countryCode: 'NO', flag: '🇳🇴' },
    { code: '+46', country: 'Sweden', countryCode: 'SE', flag: '🇸🇪' },
    { code: '+41', country: 'Switzerland', countryCode: 'CH', flag: '🇨🇭' },
    { code: '+31', country: 'Netherlands', countryCode: 'NL', flag: '🇳🇱' },
    { code: '+48', country: 'Poland', countryCode: 'PL', flag: '🇵🇱' },
    { code: '+90', country: 'Turkey', countryCode: 'TR', flag: '🇹🇷' },
    { code: '+234', country: 'Nigeria', countryCode: 'NG', flag: '🇳🇬' },
    { code: '+27', country: 'South Africa', countryCode: 'ZA', flag: '🇿🇦' },
    { code: '+998', country: 'Uzbekistan', countryCode: 'UZ', flag: '🇺🇿' },
    { code: '+964', country: 'Iraq', countryCode: 'IQ', flag: '🇮🇶' },
    { code: '+20', country: 'Egypt', countryCode: 'EG', flag: '🇪🇬' },
    { code: '+66', country: 'Thailand', countryCode: 'TH', flag: '🇹🇭' },
    { code: '+63', country: 'Philippines', countryCode: 'PH', flag: '🇵🇭' },
  ];

  // Get selected country data
  const selectedCountry = countryCodes.find(c => c.code === (formData.countryCode || '+1'));

  // Validation functions
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidPhoneNumber = (phone: string) => {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  const isFormValid = () => {
    return (
      formData.fullName.trim().length >= 2 &&
      isValidEmail(formData.email) &&
      isValidPhoneNumber(formData.phoneNumber) &&
      formData.countryCode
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
        
        {/* Enhanced Phone Number Section */}
        <div>
          <div className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <span>🌍</span>
            <span>Phone Number</span>
          </div>
          <div className={`flex border rounded-lg shadow-sm bg-white transition-colors overflow-hidden ${
            getFieldError('phoneNumber') 
              ? 'border-red-300 focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500' 
              : 'border-blue-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500'
          }`}>
            {/* Enhanced Country Code Selector */}
            <div className="flex-shrink-0 border-r border-gray-200">
              <Select 
                value={formData.countryCode || '+1'} 
                onValueChange={(value) => onSelectChange('countryCode', value)}
                disabled={isSubmitting}
              >
                <SelectTrigger className="h-14 w-32 border-0 rounded-none bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 focus:ring-0 focus:ring-offset-0 transition-all duration-200">
                  <div className="flex items-center gap-2 px-1">
                    <span className="text-xl filter drop-shadow-sm">
                      {selectedCountry?.flag || '🇺🇸'}
                    </span>
                    <span className="text-sm font-semibold text-gray-700">
                      {selectedCountry?.code || '+1'}
                    </span>
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-white/95 backdrop-blur-sm border border-gray-200 shadow-xl rounded-lg max-h-60 overflow-y-auto">
                  {countryCodes.map((country, index) => (
                    <SelectItem 
                      key={`${country.code}-${country.countryCode}-${index}`} 
                      value={country.code}
                      className="hover:bg-blue-50 cursor-pointer transition-colors duration-150 px-3 py-2"
                    >
                      <div className="flex items-center gap-3 w-full">
                        <span className="text-xl filter drop-shadow-sm">{country.flag}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-gray-800">{country.code}</span>
                            <span className="text-xs text-gray-500 truncate">{country.country}</span>
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Phone Number Input */}
            <Input
              name="phoneNumber"
              type="tel"
              placeholder="Phone Number *"
              value={formData.phoneNumber}
              onChange={onInputChange}
              disabled={isSubmitting}
              className="flex-1 h-14 border-0 rounded-none focus:ring-0 focus:ring-offset-0 text-base placeholder:text-gray-400 px-4"
            />
          </div>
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
            ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white disabled:opacity-50'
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
