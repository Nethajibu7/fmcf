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
}

interface VentureCarouselProps {
  slides: PitchdeckSlide[];
  itemsPerSlide: number;
}

export const VentureCarousel: React.FC<VentureCarouselProps> = ({
  slides,
  itemsPerSlide = 3
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Calculate total number of slides (groups of 3)
  const totalSlides = Math.ceil(slides.length / itemsPerSlide);
  
  // Generate document names for navigation
  const documentNames = ['Pitch Deck', 'Business Plan', 'Financial Model'];
  
  // Auto-slide functionality
  useEffect(() => {
    if (totalSlides <= 1) return;
    
    const startAutoSlide = () => {
      intervalRef.current = setInterval(() => {
        if (!isHovered) {
          setCurrentSlide((prev) => (prev + 1) % totalSlides);
        }
      }, 4000); // Slow, elegant 4-second intervals
    };

    startAutoSlide();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [totalSlides, isHovered]);
  
  const handleDocumentClick = (slideIndex: number) => {
    setCurrentSlide(slideIndex);
    // Reset auto-slide timer when user manually navigates
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      setTimeout(() => {
        if (!isHovered) {
          intervalRef.current = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % totalSlides);
          }, 4000);
        }
      }, 4000);
    }
  };

  return (
    <div className="relative">
      {/* Carousel Container */}
      <div 
        className="relative overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div 
          className="flex transition-all duration-1000 ease-out"
          style={{ 
            transform: `translateX(-${currentSlide * 100}%)`,
            width: `${totalSlides * 100}%`
          }}
        >
          {Array.from({ length: totalSlides }, (_, slideIndex) => (
            <div
              key={slideIndex}
              className="flex-shrink-0 w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              style={{ width: `${100 / totalSlides}%` }}
            >
              {slides
                .slice(slideIndex * itemsPerSlide, (slideIndex + 1) * itemsPerSlide)
                .map((slide, cardIndex) => (
                  <div 
                    key={slide.id} 
                    className="animate-fade-in" 
                    style={{ animationDelay: `${cardIndex * 100}ms` }}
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
                    />
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>

      {/* Document Navigation with Elegant Labels */}
      {totalSlides > 1 && (
        <div className="flex justify-center mt-8 space-x-6">
          {Array.from({ length: Math.min(totalSlides, 3) }, (_, index) => (
            <button
              key={index}
              onClick={() => handleDocumentClick(index)}
              className={`group relative px-4 py-2 rounded-xl transition-all duration-500 hover:scale-105 ${
                currentSlide === index 
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' 
                  : 'bg-card hover:bg-accent text-card-foreground border border-border hover:border-primary/30'
              }`}
            >
              <div className="flex items-center space-x-2">
                <div 
                  className={`w-2 h-2 rounded-full transition-all duration-500 ${
                    currentSlide === index ? 'bg-primary-foreground' : 'bg-muted-foreground/60'
                  }`}
                />
                <span className="text-xs font-medium tracking-wide">
                  {documentNames[index]}
                </span>
              </div>
              
              {/* Whisper-like Tooltip */}
              <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 px-3 py-1.5 bg-popover/95 backdrop-blur-sm border border-border/50 text-popover-foreground text-xs rounded-lg opacity-0 group-hover:opacity-100 group-hover:translate-y-1 transition-all duration-500 ease-out whitespace-nowrap pointer-events-none shadow-lg">
                Click to tag @pitch deck
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 bg-popover border-r border-b border-border/50 rotate-45 -mt-1"></div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};