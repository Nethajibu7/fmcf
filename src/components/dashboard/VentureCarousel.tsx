
import React, { useState, useEffect, useRef } from 'react';
import { PitchdeckVentureCard } from './PitchdeckVentureCard';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface PitchdeckSlide {
  id: string;
  venture_name: string;
  logo_url?: string;
  category: string;
  description?: string;
  market_share: string;
  stage: string;
  ask: string;
  equity_range?: string;
  background_color: string;
  created_at: string;
  user_id: string;
}

interface VentureCarouselProps {
  slides: PitchdeckSlide[];
  itemsPerSlide: number;
  onSlideDeleted?: () => void;
}

export const VentureCarousel: React.FC<VentureCarouselProps> = ({
  slides,
  itemsPerSlide = 3,
  onSlideDeleted
}) => {
  const { user } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Calculate total number of slides (groups of 3)
  const totalSlides = Math.ceil(slides.length / itemsPerSlide);
  
  // Auto-slide functionality - moves one card at a time every 5 seconds
  useEffect(() => {
    if (totalSlides <= 1 || isHovered) return;
    
    intervalRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 5000); // Auto-slide every 5 seconds
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [totalSlides, isHovered]);
  
  const handleDotClick = (slideIndex: number) => {
    setCurrentSlide(slideIndex);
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

  const handleDeleteSlide = async (slideId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('pitchdeck_slides')
        .delete()
        .eq('id', slideId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error deleting slide:', error);
        return;
      }

      // Call the callback to refresh slides
      if (onSlideDeleted) {
        onSlideDeleted();
      }
    } catch (error) {
      console.error('Error deleting slide:', error);
    }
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
          className="flex transition-transform duration-700 ease-in-out"
          style={{ 
            transform: `translateX(-${currentSlide * (100 / totalSlides)}%)`,
            width: `${100 * totalSlides}%`
          }}
        >
          {Array.from({ length: totalSlides }, (_, slideIndex) => (
            <div
              key={slideIndex}
              className="flex-shrink-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-2"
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
                        equityRange={slide.equity_range}
                        backgroundColor={slide.background_color}
                        createdAt={slide.created_at}
                         userId={slide.user_id}
                         allVentureCards={slides}
                         onDelete={() => handleDeleteSlide(slide.id)}
                      />
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Dots */}
      {totalSlides > 1 && (
        <div className="flex justify-center mt-8 space-x-3">
          {Array.from({ length: totalSlides }, (_, index) => (
            <button
              key={index}
              onClick={() => handleDotClick(index)}
              className={`relative w-4 h-4 rounded-full transition-all duration-300 hover:scale-110 ${
                currentSlide === index 
                  ? 'bg-blue-600 shadow-lg shadow-blue-600/30' 
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            >
              {/* Active indicator ring */}
              {currentSlide === index && (
                <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-pulse" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
