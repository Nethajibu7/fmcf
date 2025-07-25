import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface AnimatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const AnimatedInput: React.FC<AnimatedInputProps> = ({
  label,
  error,
  className,
  value,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(!!value);

  useEffect(() => {
    setHasValue(!!value);
  }, [value]);

  const isFloating = isFocused || hasValue;

  return (
    <div className="relative">
      <input
        {...props}
        value={value}
        className={cn(
          "w-full px-4 pt-6 pb-2 border border-gray-200 rounded-xl bg-white transition-all duration-200 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20",
          error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
          className
        )}
        onFocus={(e) => {
          setIsFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          props.onBlur?.(e);
        }}
      />
      <label
        className={cn(
          "absolute left-4 transition-all duration-200 pointer-events-none text-gray-500",
          isFloating
            ? "top-2 text-xs font-medium text-primary"
            : "top-1/2 -translate-y-1/2 text-base"
        )}
      >
        {label}
      </label>
      {error && (
        <p className="mt-1 text-sm text-red-500 animate-fade-in">{error}</p>
      )}
    </div>
  );
};

interface AnimatedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const AnimatedTextarea: React.FC<AnimatedTextareaProps> = ({
  label,
  error,
  className,
  value,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(!!value);

  useEffect(() => {
    setHasValue(!!value);
  }, [value]);

  const isFloating = isFocused || hasValue;

  return (
    <div className="relative">
      <textarea
        {...props}
        value={value}
        className={cn(
          "w-full px-4 pt-6 pb-2 border border-gray-200 rounded-xl bg-white transition-all duration-200 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none min-h-[100px]",
          error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
          className
        )}
        onFocus={(e) => {
          setIsFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          props.onBlur?.(e);
        }}
      />
      <label
        className={cn(
          "absolute left-4 transition-all duration-200 pointer-events-none text-gray-500",
          isFloating
            ? "top-2 text-xs font-medium text-primary"
            : "top-6 text-base"
        )}
      >
        {label}
      </label>
      {error && (
        <p className="mt-1 text-sm text-red-500 animate-fade-in">{error}</p>
      )}
    </div>
  );
};