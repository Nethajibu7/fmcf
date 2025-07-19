import React from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  BarChart,
  HandCoins,
  Briefcase,
  Proportions,
  X,
  Link,
} from 'lucide-react';

interface VentureCardPopupProps {
  id: string;
  ventureName: string;
  logoUrl?: string;
  category: string;
  description?: string;
  marketShare: string;
  stage: string;
  ask: string;
  backgroundColor: string;
  createdAt: string;
  isOpen: boolean;
  onClose: () => void;
  onConnect: () => void;
}

export const VentureCardPopup: React.FC<VentureCardPopupProps> = ({
  ventureName,
  logoUrl,
  category,
  description,
  marketShare,
  stage,
  ask,
  backgroundColor,
  isOpen,
  onClose,
  onConnect,
}) => {
  if (!isOpen) return null;

  // Sample background venture cards for the stack effect
  const backgroundCards = [
    { name: "TechFlow", bg: "from-purple-500 to-pink-500", delay: "0.1s" },
    { name: "InnovateLab", bg: "from-blue-500 to-cyan-500", delay: "0.2s" },
    { name: "StartupHub", bg: "from-green-500 to-teal-500", delay: "0.3s" },
    { name: "VentureSpace", bg: "from-orange-500 to-red-500", delay: "0.4s" },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      {/* Background Card Stack */}
      <div className="absolute inset-0 flex items-center justify-center">
        {backgroundCards.map((card, index) => (
          <div
            key={index}
            className={`absolute w-72 h-96 bg-gradient-to-br ${card.bg} rounded-[28px] shadow-2xl opacity-20 animate-bounce-in`}
            style={{
              transform: `translateX(${(index - 1.5) * 80}px) translateY(${index * 10}px) rotate(${(index - 1.5) * 8}deg) scale(${0.85 - index * 0.05})`,
              animationDelay: card.delay,
              zIndex: 10 - index,
            }}
          >
            <div className="p-6 text-white">
              <div className="w-full h-32 bg-white/10 rounded-xl mb-4 flex items-center justify-center">
                <Building2 className="h-8 w-8 text-white/60" />
              </div>
              <h3 className="text-lg font-bold text-white/80">{card.name}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Main Card with Enhanced Stack Animation */}
      <div 
        className="relative w-full max-w-sm mx-auto z-50 animate-bounce-in"
        style={{
          animationDelay: "0.5s"
        }}
      >
        {/* Card Shadow Stack Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-400/30 to-purple-400/30 rounded-[28px] transform translate-x-2 translate-y-2 blur-sm scale-[0.98]" />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-400/40 to-purple-400/40 rounded-[28px] transform translate-x-1 translate-y-1 blur-[1px] scale-[0.99]" />
        
        {/* Main Card with Gradient Background */}
        <div className="relative bg-gradient-to-br from-blue-500 via-blue-600 to-purple-600 rounded-[28px] shadow-[0_25px_50px_-8px_rgba(0,0,0,0.4)] overflow-hidden transform hover:scale-[1.02] transition-transform duration-300">
          
          {/* Logo/Image Section */}
          <div className="bg-black/80 rounded-t-[28px] p-3 flex items-center justify-center min-h-[180px]">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${ventureName} logo`}
                className="w-full h-full object-contain rounded-xl bg-white/10 p-2 animate-fade-in"
                style={{ animationDelay: "0.8s" }}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className="w-full h-full flex items-center justify-center bg-white/10 rounded-xl animate-fade-in"
              style={{ 
                display: logoUrl ? 'none' : 'flex',
                animationDelay: "0.8s"
              }}
            >
              <Building2 className="h-8 w-8 text-white/80" />
            </div>
          </div>

          {/* Content Section */}
          <div className="p-6 text-white space-y-6">
            
            {/* Title */}
            <div className="animate-fade-in" style={{ animationDelay: "0.9s" }}>
              <h2 className="text-xl font-bold text-white mb-1">{ventureName}</h2>
              {description && (
                <p className="text-white/80 text-sm leading-relaxed">
                  {description}
                </p>
              )}
            </div>

            {/* Metadata with Icons */}
            <div className="flex items-center space-x-6 animate-fade-in" style={{ animationDelay: "1.0s" }}>
              <div className="flex items-start space-x-2">
                <Briefcase className="h-4 w-4 text-white/70 mt-1" />
                <div className="flex flex-col">
                  <span className="text-sm text-white/70">Category</span>
                  <span className="text-sm font-medium text-white">{category}</span>
                </div>
              </div>
            
              <div className="flex items-start space-x-2">
                <BarChart className="h-4 w-4 text-white/70 mt-1" />
                <div className="flex flex-col">
                  <span className="text-sm text-white/70">Market Share</span>
                  <span className="text-sm font-medium text-white">{marketShare}</span>
                </div>
              </div>
            
              <div className="flex items-start space-x-2">
                <Proportions className="h-4 w-4 text-white/70 mt-1" />
                <div className="flex flex-col">
                  <span className="text-sm text-white/70">Stage</span>
                  <span className="text-sm font-medium text-white">{stage}</span>
                </div>
              </div>
            </div>

            {/* Ask Section */}
            <div className="bg-white/10 rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "1.1s" }}>
              <div className="flex items-center space-x-2 mb-2">
                <HandCoins className="h-4 w-4 text-white/80" />
                <span className="text-sm text-white/70 font-medium">Ask</span>
              </div>
              <p className="text-sm text-white/95 leading-relaxed">{ask}</p>
            </div>

            {/* Bottom Action Buttons */}
            <div className="flex justify-center space-x-4 pt-2 animate-fade-in" style={{ animationDelay: "1.2s" }}>
              <button
                onClick={onClose}
                className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20 group"
              >
                <X className="h-5 w-5 group-hover:rotate-90 transition-transform duration-200" />
              </button>
              
              <button
                onClick={onConnect}
                className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20 group"
              >
                <Link className="h-5 w-5 group-hover:rotate-12 transition-transform duration-200" />
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};