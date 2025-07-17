import React, { useState, useEffect, useRef } from 'react';
import { PitchdeckVentureCard } from './PitchdeckVentureCard';

interface PitchdeckSlide {
  id: string;
  venture_name: string;
  logo_url?: string;
  category: string;
  description?: string;
  market_share: string;
  stage: string;
  ask: string;
  background_color: string;
  created_at: string;
  user_id: string;
}

interface VentureCarouselProps {
  slides: PitchdeckSlide[];
  itemsPerSlide: number;
}

export const VentureCarousel: React.FC<VentureCarouselProps> = ({
  slides,
  itemsPerSlide = 3
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Calculate how many slides we can show at once and total cards
  const maxIndex = Math.max(0, slides.length - itemsPerSlide);
  
  // Auto-slide functionality - moves one card every 5 seconds
  useEffect(() => {
    if (slides.length <= itemsPerSlide || isHovered) return;
    
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        // Move one card at a time, loop back to 0 when reaching the end
        return prev >= maxIndex ? 0 : prev + 1;
      });
    }, 5000); // Auto-slide every 5 seconds
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [slides.length, itemsPerSlide, maxIndex, isHovered]);
  
  const handleDotClick = (dotIndex: number) => {
    // Each dot represents 3 cards, so multiply by itemsPerSlide
    const targetIndex = Math.min(dotIndex * itemsPerSlide, maxIndex);
    setCurrentIndex(targetIndex);
  };
  
  const handleMouseEnter = () => {
    setIsHovered(true);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };
  
  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  return (
    <div 
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Carousel Container */}
      <div className="relative overflow-hidden rounded-2xl">
        <div 
          className="flex transition-transform duration-700 ease-in-out gap-6"
          style={{ 
            transform: `translateX(-${(currentIndex * (100 / itemsPerSlide))}%)`,
          }}
        >
          {slides.map((slide, index) => (
            <div 
              key={slide.id} 
              className="flex-shrink-0 animate-fade-in" 
              style={{ 
                width: `${100 / itemsPerSlide}%`,
                animationDelay: `${(index % itemsPerSlide) * 100}ms` 
              }}
            >
              <PitchdeckVentureCard
                id={slide.id}
                ventureName={slide.venture_name}
                logoUrl={slide.logo_url}
                category={slide.category}
                description={slide.description}
                marketShare={slide.market_share}
                stage={slide.stage}
                ask={slide.ask}
                backgroundColor={slide.background_color}
                createdAt={slide.created_at}
                userId={slide.user_id}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Dots */}
      {slides.length > itemsPerSlide && (
        <div className="flex justify-center mt-8 space-x-3">
          {Array.from({ length: Math.ceil(slides.length / itemsPerSlide) }, (_, index) => {
            const isActive = Math.floor(currentIndex / itemsPerSlide) === index;
            return (
              <button
                key={index}
                onClick={() => handleDotClick(index)}
                className={`relative w-4 h-4 rounded-full transition-all duration-300 hover:scale-110 ${
                  isActive
                    ? 'bg-blue-600 shadow-lg shadow-blue-600/30' 
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Go to slide group ${index + 1}`}
              >
                {/* Active indicator ring */}
                {isActive && (
                  <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};