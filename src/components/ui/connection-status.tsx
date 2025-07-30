import React from 'react';
import { cn } from '@/lib/utils';
import { Wifi, WifiOff } from 'lucide-react';

interface ConnectionStatusProps {
  isConnected: boolean;
  showText?: boolean;
  className?: string;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({
  isConnected,
  showText = false,
  className
}) => {
  return (
    <div className={cn(
      "flex items-center gap-2 transition-all duration-200",
      className
    )}>
      <div className={cn(
        "flex items-center justify-center w-4 h-4 rounded-full transition-colors",
        isConnected 
          ? "bg-emerald-500 text-white" 
          : "bg-amber-500 text-white"
      )}>
        {isConnected ? (
          <Wifi className="w-2.5 h-2.5" />
        ) : (
          <WifiOff className="w-2.5 h-2.5" />
        )}
      </div>
      {showText && (
        <span className={cn(
          "text-xs font-medium transition-colors",
          isConnected 
            ? "text-emerald-600 dark:text-emerald-400" 
            : "text-amber-600 dark:text-amber-400"
        )}>
          {isConnected ? "Live" : "Offline"}
        </span>
      )}
    </div>
  );
};