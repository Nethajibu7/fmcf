
import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface AnimatedTextFieldProps {
  id: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  placeholder: string;
  label: string;
  error?: string | null;
  className?: string;
}

const AnimatedTextField: React.FC<AnimatedTextFieldProps> = ({
  id,
  name,
  type = 'text',
  value,
  onChange,
  disabled = false,
  placeholder,
  label,
  error,
  className,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasContent, setHasContent] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setHasContent(value.length > 0);
  };

  const isLabelFloated = isFocused || hasContent || value.length > 0;

  return (
    <div className={cn("relative w-full group", className)}>
      {/* Input Field */}
      <div className="relative">
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          placeholder=""
          className={cn(
            "peer w-full h-16 px-4 pt-6 pb-2 border-2 rounded-xl text-base bg-white/90 backdrop-blur-sm",
            "transition-all duration-300 ease-in-out",
            "focus:outline-none focus:ring-0",
            "placeholder-transparent",
            // Default state
            "border-gray-200 shadow-sm",
            // Focus state
            "focus:border-blue-400 focus:shadow-lg focus:shadow-blue-100/50 focus:bg-white",
            // Hover state
            "hover:border-gray-300 hover:shadow-md",
            // Error state
            error && "border-red-300 focus:border-red-400 focus:shadow-red-100/50",
            // Disabled state
            disabled && "bg-gray-50 cursor-not-allowed opacity-60",
            // Animation classes
            "transform hover:scale-[1.02] focus:scale-[1.02]"
          )}
        />
        
        {/* Animated Label */}
        <label
          htmlFor={id}
          className={cn(
            "absolute left-4 text-gray-500 pointer-events-none",
            "transition-all duration-300 ease-in-out transform-gpu",
            // Default position
            !isLabelFloated && "top-5 text-base",
            // Floated position
            isLabelFloated && "top-2 text-sm scale-90 origin-left",
            // Focus colors
            isFocused && !error && "text-blue-500",
            // Error colors
            error && "text-red-500",
            // Smooth scaling animation
            "will-change-transform"
          )}
        >
          {label}
        </label>

        {/* Focus Ring Animation */}
        <div
          className={cn(
            "absolute inset-0 rounded-xl pointer-events-none",
            "transition-all duration-300 ease-in-out",
            "border-2 border-transparent",
            isFocused && !error && "border-blue-400 shadow-lg shadow-blue-100/30",
            isFocused && error && "border-red-400 shadow-lg shadow-red-100/30",
            "opacity-0",
            isFocused && "opacity-100"
          )}
        />

        {/* Success Indicator */}
        {value && !error && !isFocused && (
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-2 px-1">
          <p className="text-red-500 text-sm animate-fade-in flex items-center gap-2">
            <span className="w-1 h-1 bg-red-500 rounded-full animate-pulse" />
            {error}
          </p>
        </div>
      )}

      {/* Bottom Border Animation */}
      <div
        className={cn(
          "absolute bottom-0 left-1/2 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400",
          "transition-all duration-300 ease-in-out transform -translate-x-1/2",
          "rounded-full",
          isFocused && !error ? "w-full opacity-100" : "w-0 opacity-0"
        )}
      />
    </div>
  );
};

export default AnimatedTextField;
