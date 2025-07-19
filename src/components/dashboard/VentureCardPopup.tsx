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

interface VentureCard {
  id: string;
  ventureName: string;
  logoUrl?: string;
  category: string;
  description?: string;
  marketShare: string;
  stage: string;
  ask: string;
  backgroundColor: string;
}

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
  ventureCards?: VentureCard[];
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
  ventureCards = [],
}) => {
  const [currentCardIndex, setCurrentCardIndex] = React.useState(0);
  const [isTransitioning, setIsTransitioning] = React.useState(false);

  if (!isOpen) return null;

  // Use provided venture cards or fallback to sample cards
  const displayCards = ventureCards.length > 0 ? ventureCards : [
    { 
      id: "sample-1", 
      ventureName: "TechFlow", 
      category: "Technology", 
      description: "Innovative tech solutions for modern businesses",
      marketShare: "5%", 
      stage: "Series A", 
      ask: "Looking for strategic partnerships and growth capital",
      backgroundColor: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    },
    { 
      id: "sample-2", 
      ventureName: "InnovateLab", 
      category: "Healthcare", 
      description: "Revolutionary healthcare technology platform",
      marketShare: "3%", 
      stage: "Seed", 
      ask: "Seeking investment to scale our platform",
      backgroundColor: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
    },
    { 
      id: "sample-3", 
      ventureName: "StartupHub", 
      category: "Fintech", 
      description: "Next-generation financial services",
      marketShare: "7%", 
      stage: "Series B", 
      ask: "Expanding to new markets with strategic capital",
      backgroundColor: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
    },
    { 
      id: "sample-4", 
      ventureName: "VentureSpace", 
      category: "E-commerce", 
      description: "Transforming online retail experiences",
      marketShare: "12%", 
      stage: "Growth", 
      ask: "Partnership opportunities for global expansion",
      backgroundColor: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
    },
  ];

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const leftThreshold = rect.width * 0.3; // Left 30% of the popup
    
    if (x < leftThreshold && !isTransitioning && displayCards.length > 1) {
      setIsTransitioning(true);
      setCurrentCardIndex((prev) => (prev + 1) % displayCards.length);
      setTimeout(() => setIsTransitioning(false), 600);
    }
  };

  const currentCard = displayCards[currentCardIndex] || displayCards[0];
  const stackCards = displayCards.slice(0, Math.min(4, displayCards.length));

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onMouseMove={handleMouseMove}
    >
      {/* Interactive Background Card Stack */}
      <div className="absolute inset-0 flex items-center justify-center">
        {stackCards.map((card, index) => {
          const isCurrentCard = index === currentCardIndex;
          const isNextCard = index === (currentCardIndex + 1) % stackCards.length;
          
          return (
            <div
              key={card.id}
              className={`absolute w-72 h-96 rounded-[28px] shadow-2xl transition-all duration-600 ease-out ${
                isTransitioning && isCurrentCard 
                  ? 'animate-slide-out-left opacity-0' 
                  : isTransitioning && isNextCard
                  ? 'animate-slide-in-from-right'
                  : 'animate-bounce-in'
              }`}
              style={{
                background: card.backgroundColor || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                transform: `translateX(${(index - currentCardIndex) * 60}px) translateY(${Math.abs(index - currentCardIndex) * 8}px) rotate(${(index - currentCardIndex) * 4}deg) scale(${1 - Math.abs(index - currentCardIndex) * 0.05})`,
                opacity: Math.abs(index - currentCardIndex) > 2 ? 0 : 0.7 - Math.abs(index - currentCardIndex) * 0.2,
                zIndex: 20 - Math.abs(index - currentCardIndex),
                animationDelay: `${index * 0.1}s`,
              }}
            >
              <div className="p-6 text-white h-full flex flex-col">
                <div className="w-full h-32 bg-white/10 rounded-xl mb-4 flex items-center justify-center flex-shrink-0">
                  {card.logoUrl ? (
                    <img 
                      src={card.logoUrl} 
                      alt={`${card.ventureName} logo`}
                      className="w-full h-full object-contain rounded-xl"
                    />
                  ) : (
                    <Building2 className="h-8 w-8 text-white/60" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white/90 mb-2">{card.ventureName}</h3>
                  <p className="text-sm text-white/70 mb-2">{card.category}</p>
                  {card.description && (
                    <p className="text-xs text-white/60 line-clamp-2">{card.description}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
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
              <h2 className="text-xl font-bold text-white mb-1">{currentCard.ventureName}</h2>
              {currentCard.description && (
                <p className="text-white/80 text-sm leading-relaxed">
                  {currentCard.description}
                </p>
              )}
            </div>

            {/* Metadata with Icons */}
            <div className="flex items-center space-x-6 animate-fade-in" style={{ animationDelay: "1.0s" }}>
              <div className="flex items-start space-x-2">
                <Briefcase className="h-4 w-4 text-white/70 mt-1" />
                <div className="flex flex-col">
                  <span className="text-sm text-white/70">Category</span>
                  <span className="text-sm font-medium text-white">{currentCard.category}</span>
                </div>
              </div>
            
              <div className="flex items-start space-x-2">
                <BarChart className="h-4 w-4 text-white/70 mt-1" />
                <div className="flex flex-col">
                  <span className="text-sm text-white/70">Market Share</span>
                  <span className="text-sm font-medium text-white">{currentCard.marketShare}</span>
                </div>
              </div>
            
              <div className="flex items-start space-x-2">
                <Proportions className="h-4 w-4 text-white/70 mt-1" />
                <div className="flex flex-col">
                  <span className="text-sm text-white/70">Stage</span>
                  <span className="text-sm font-medium text-white">{currentCard.stage}</span>
                </div>
              </div>
            </div>

            {/* Ask Section */}
            <div className="bg-white/10 rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "1.1s" }}>
              <div className="flex items-center space-x-2 mb-2">
                <HandCoins className="h-4 w-4 text-white/80" />
                <span className="text-sm text-white/70 font-medium">Ask</span>
              </div>
              <p className="text-sm text-white/95 leading-relaxed">{currentCard.ask}</p>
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