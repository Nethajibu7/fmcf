import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChevronDown, Search } from 'lucide-react';

interface ModernPhoneInputProps {
  value: string;
  countryCode: string;
  onPhoneChange: (phone: string) => void;
  onCountryCodeChange: (code: string) => void;
}

const countryCodes = [
  { code: '+43', country: 'Austria', flag: '🇦🇹', name: 'Austria' },
  { code: '+32', country: 'Belgium', flag: '🇧🇪', name: 'Belgium' },
  { code: '+359', country: 'Bulgaria', flag: '🇧🇬', name: 'Bulgaria' },
  { code: '+385', country: 'Croatia', flag: '🇭🇷', name: 'Croatia' },
  { code: '+1', country: 'United States', flag: '🇺🇸', name: 'United States' },
  { code: '+91', country: 'India', flag: '🇮🇳', name: 'India' },
  { code: '+44', country: 'United Kingdom', flag: '🇬🇧', name: 'United Kingdom' },
  { code: '+33', country: 'France', flag: '🇫🇷', name: 'France' },
  { code: '+49', country: 'Germany', flag: '🇩🇪', name: 'Germany' },
  { code: '+86', country: 'China', flag: '🇨🇳', name: 'China' },
  { code: '+81', country: 'Japan', flag: '🇯🇵', name: 'Japan' },
  { code: '+82', country: 'South Korea', flag: '🇰🇷', name: 'South Korea' },
  { code: '+61', country: 'Australia', flag: '🇦🇺', name: 'Australia' },
  { code: '+55', country: 'Brazil', flag: '🇧🇷', name: 'Brazil' },
  { code: '+39', country: 'Italy', flag: '🇮🇹', name: 'Italy' },
  { code: '+34', country: 'Spain', flag: '🇪🇸', name: 'Spain' },
  { code: '+31', country: 'Netherlands', flag: '🇳🇱', name: 'Netherlands' },
  { code: '+46', country: 'Sweden', flag: '🇸🇪', name: 'Sweden' },
  { code: '+47', country: 'Norway', flag: '🇳🇴', name: 'Norway' },
  { code: '+45', country: 'Denmark', flag: '🇩🇰', name: 'Denmark' },
];

export const ModernPhoneInput: React.FC<ModernPhoneInputProps> = ({
  value,
  countryCode,
  onPhoneChange,
  onCountryCodeChange,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [phoneValue, setPhoneValue] = useState(value);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedCountry = countryCodes.find(c => c.code === countryCode) || countryCodes[0];

  const filteredCountries = countryCodes.filter(country =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    country.code.includes(searchQuery)
  );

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
    setSearchQuery('');
  };

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-muted-foreground">Phonenumber*</Label>
      <div className="relative">
        <div className="flex rounded-lg border border-input bg-background has-[:focus]:ring-2 has-[:focus]:ring-ring has-[:focus]:border-transparent overflow-hidden">
          {/* Country Code Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center px-3 py-3 bg-background border-r border-input hover:bg-muted/50 focus:outline-none focus:bg-muted/50 transition-colors"
            >
              <span className="text-lg mr-2">{selectedCountry.flag}</span>
              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-72 bg-background border border-border rounded-lg shadow-lg z-50 overflow-hidden">
                {/* Search Input */}
                <div className="p-3 border-b border-border">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search for countries"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Countries List */}
                <div className="max-h-48 overflow-y-auto">
                  {filteredCountries.map((country) => (
                    <button
                      key={country.code}
                      type="button"
                      onClick={() => handleCountrySelect(country.code)}
                      className={`w-full flex items-center px-4 py-3 hover:bg-muted/50 text-left transition-colors ${
                        selectedCountry.code === country.code ? 'bg-muted' : ''
                      }`}
                    >
                      <span className="text-lg mr-3">{country.flag}</span>
                      <span className="font-medium text-foreground flex-1">{country.name}</span>
                      <span className="text-sm text-muted-foreground">{country.code}</span>
                      {selectedCountry.code === country.code && (
                        <div className="ml-2 w-2 h-2 bg-primary rounded-full"></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Phone Number Input */}
          <div className="flex-1 flex items-center">
            <span className="px-3 py-3 text-sm font-medium text-foreground bg-background">
              {selectedCountry.code}
            </span>
            <Input
              type="tel"
              value={phoneValue}
              onChange={handlePhoneChange}
              placeholder="Enter your phone number"
              className="flex-1 border-0 bg-transparent focus:ring-0 focus:border-0 shadow-none px-0"
            />
          </div>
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