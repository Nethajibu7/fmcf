import React, { useState } from 'react';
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
  
  // Calculate total number of slides (groups of 3)
  const totalSlides = Math.ceil(slides.length / itemsPerSlide);
  
  // Generate document names for navigation
  const documentNames = ['Pitch Deck', 'Business Plan', 'Financial Model'];
  
  const handleDocumentClick = (slideIndex: number) => {
    setCurrentSlide(slideIndex);
  };

  return (
    <div className="relative">
      {/* Carousel Container */}
      <div className="relative overflow-hidden">
        <div 
          className="flex transition-transform duration-700 ease-in-out"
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

      {/* Document Navigation Dots */}
      {totalSlides > 1 && (
        <div className="flex justify-center mt-8 space-x-4">
          {Array.from({ length: Math.min(totalSlides, 3) }, (_, index) => (
            <button
              key={index}
              onClick={() => handleDocumentClick(index)}
              className={`group relative px-6 py-3 rounded-2xl border-2 transition-all duration-300 hover:shadow-lg hover:scale-105 ${
                currentSlide === index 
                  ? 'bg-blue-600 border-blue-600 text-white shadow-lg scale-105' 
                  : 'bg-white border-gray-200 text-gray-700 hover:border-blue-300 hover:bg-blue-50'
              }`}
              style={{ minWidth: '140px' }}
            >
              <div className="flex items-center justify-center space-x-2">
                <div 
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    currentSlide === index ? 'bg-white' : 'bg-gray-400'
                  }`}
                />
                <span className="text-sm font-medium">
                  {documentNames[index] || `Slide ${index + 1}`}
                </span>
              </div>
              
              {/* Tooltip */}
              <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 px-3 py-1 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
                Click to tag @{documentNames[index] || `Document${index + 1}`}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-800 rotate-45"></div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};