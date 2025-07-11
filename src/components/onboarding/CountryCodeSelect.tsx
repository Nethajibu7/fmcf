
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface CountryCodeSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  error?: boolean;
}

const CountryCodeSelect: React.FC<CountryCodeSelectProps> = ({
  value,
  onValueChange,
  disabled = false,
  error = false,
}) => {
  const countryCodes = [
    { code: '+1', country: 'United States', flag: '🇺🇸' },
    { code: '+91', country: 'India', flag: '🇮🇳' },
    { code: '+86', country: 'China', flag: '🇨🇳' },
    { code: '+62', country: 'Indonesia', flag: '🇮🇩' },
    { code: '+55', country: 'Brazil', flag: '🇧🇷' },
    { code: '+92', country: 'Pakistan', flag: '🇵🇰' },
    { code: '+880', country: 'Bangladesh', flag: '🇧🇩' },
    { code: '+234', country: 'Nigeria', flag: '🇳🇬' },
    { code: '+7', country: 'Russia', flag: '🇷🇺' },
    { code: '+81', country: 'Japan', flag: '🇯🇵' },
    { code: '+44', country: 'United Kingdom', flag: '🇬🇧' },
    { code: '+33', country: 'France', flag: '🇫🇷' },
    { code: '+49', country: 'Germany', flag: '🇩🇪' },
    { code: '+39', country: 'Italy', flag: '🇮🇹' },
    { code: '+82', country: 'South Korea', flag: '🇰🇷' },
    { code: '+63', country: 'Philippines', flag: '🇵🇭' },
    { code: '+20', country: 'Egypt', flag: '🇪🇬' },
    { code: '+34', country: 'Spain', flag: '🇪🇸' },
    { code: '+90', country: 'Turkey', flag: '🇹🇷' },
    { code: '+27', country: 'South Africa', flag: '🇿🇦' }
  ];

  return (
    <Select
      value={value || '+1'}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <SelectTrigger 
        className={cn(
          "h-16 w-24 border-2 rounded-l-xl rounded-r-none bg-white/90 backdrop-blur-sm",
          "border-r border-gray-200 transition-all duration-300 ease-in-out",
          "hover:bg-gray-50 focus:ring-1 focus:ring-offset-0",
          "transform hover:scale-[1.02] focus:scale-[1.02]",
          error ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-blue-400"
        )}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg animate-pulse">
            {countryCodes.find((c) => c.code === (value || '+1'))?.flag || '🇺🇸'}
          </span>
        </div>
      </SelectTrigger>
      <SelectContent className="bg-white border border-gray-200 shadow-xl max-h-60 overflow-y-auto rounded-xl">
        {countryCodes.map((country) => (
          <SelectItem
            key={`${country.code}-${country.country}`}
            value={country.code}
            className="hover:bg-blue-50 cursor-pointer transition-colors duration-200 rounded-lg mx-1"
          >
            <div className="flex items-center gap-3 py-1">
              <span className="text-lg">{country.flag}</span>
              <span className="text-sm font-medium">{country.code}</span>
              <span className="text-xs text-gray-500 truncate">{country.country}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default CountryCodeSelect;
