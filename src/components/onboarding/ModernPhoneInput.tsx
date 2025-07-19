import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChevronDown } from 'lucide-react';

interface ModernPhoneInputProps {
  value: string;
  countryCode: string;
  onPhoneChange: (phone: string) => void;
  onCountryCodeChange: (code: string) => void;
}

const countryCodes = [
  { code: '+1', country: 'US', flag: '🇺🇸' },
  { code: '+91', country: 'IN', flag: '🇮🇳' },
  { code: '+44', country: 'UK', flag: '🇬🇧' },
  { code: '+33', country: 'FR', flag: '🇫🇷' },
  { code: '+49', country: 'DE', flag: '🇩🇪' },
  { code: '+86', country: 'CN', flag: '🇨🇳' },
  { code: '+81', country: 'JP', flag: '🇯🇵' },
  { code: '+82', country: 'KR', flag: '🇰🇷' },
  { code: '+61', country: 'AU', flag: '🇦🇺' },
  { code: '+55', country: 'BR', flag: '🇧🇷' },
];

export const ModernPhoneInput: React.FC<ModernPhoneInputProps> = ({
  value,
  countryCode,
  onPhoneChange,
  onCountryCodeChange,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [phoneValue, setPhoneValue] = useState(value);

  const selectedCountry = countryCodes.find(c => c.code === countryCode) || countryCodes[0];

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    // Remove all non-numeric characters except spaces
    const cleaned = input.replace(/[^\d\s]/g, '');
    setPhoneValue(cleaned);
    onPhoneChange(cleaned);
  };

  const handleCountrySelect = (code: string) => {
    onCountryCodeChange(code);
    setIsDropdownOpen(false);
  };

  const formatPlaceholder = () => {
    switch (countryCode) {
      case '+91':
        return '98765 43210';
      case '+1':
        return '(555) 123-4567';
      case '+44':
        return '7911 123456';
      default:
        return '123 456 7890';
    }
  };

  return (
    <div className="space-y-2">
      <Label>Phone Number</Label>
      <div className="relative">
        <div className="flex">
          {/* Country Code Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center px-4 py-4 bg-gray-50 border border-r-0 border-gray-300 rounded-l-xl hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            >
              <span className="text-lg mr-2">{selectedCountry.flag}</span>
              <span className="text-gray-700 font-medium">{selectedCountry.code}</span>
              <ChevronDown className={`w-4 h-4 ml-2 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto">
                {countryCodes.map((country) => (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => handleCountrySelect(country.code)}
                    className="w-full flex items-center px-4 py-3 hover:bg-gray-50 text-left transition-colors"
                  >
                    <span className="text-lg mr-3">{country.flag}</span>
                    <span className="font-medium text-gray-700">{country.code}</span>
                    <span className="ml-auto text-sm text-gray-500">{country.country}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Phone Number Input */}
          <Input
            type="tel"
            value={phoneValue}
            onChange={handlePhoneChange}
            placeholder={formatPlaceholder()}
            className="flex-1 rounded-l-none border-l-0 p-4 text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
          />
        </div>

        {/* Combined Display Example */}
        <div className="mt-2 text-sm text-gray-500">
          {phoneValue && (
            <span>Your number: {countryCode} {phoneValue}</span>
          )}
        </div>
      </div>

      {/* Click outside to close dropdown */}
      {isDropdownOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsDropdownOpen(false)}
        />
      )}
    </div>
  );
};