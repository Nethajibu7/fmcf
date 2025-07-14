import React, { useState, useEffect, useRef } from 'react';

interface CarouselItem {
  id: string;
  imageUrl: string;
  title: string;
  description?: string;
}

interface PitchdeckVentureCardCarouselProps {
  items: CarouselItem[];
  autoScrollSpeed?: number;
}

export const PitchdeckVentureCardCarousel: React.FC<PitchdeckVentureCardCarouselProps> = ({
  items,
  autoScrollSpeed = 4000
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Calculate total number of slides (groups of 3)
  const itemsPerSlide = 3;
  const totalSlides = Math.ceil(items.length / itemsPerSlide);
  
  // Auto-scroll functionality
  useEffect(() => {
    if (totalSlides <= 1) return;
    
    const startAutoScroll = () => {
      intervalRef.current = setInterval(() => {
        if (!isHovered) {
          setCurrentSlide((prev) => (prev + 1) % totalSlides);
        }
      }, autoScrollSpeed);
    };

    startAutoScroll();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [totalSlides, isHovered, autoScrollSpeed]);
  
  const handleDotClick = (slideIndex: number) => {
    setCurrentSlide(slideIndex);
    // Reset auto-scroll timer when user manually navigates
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      setTimeout(() => {
        if (!isHovered) {
          intervalRef.current = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % totalSlides);
          }, autoScrollSpeed);
        }
      }, autoScrollSpeed);
    }
  };

  return (
    <div className="relative w-full">
      {/* Carousel Container */}
      <div 
        className="relative overflow-hidden rounded-xl"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div 
          className="flex transition-all duration-1000 ease-in-out"
          style={{ 
            transform: `translateX(-${currentSlide * 100}%)`,
            width: `${totalSlides * 100}%`
          }}
        >
          {Array.from({ length: totalSlides }, (_, slideIndex) => (
            <div
              key={slideIndex}
              className="flex-shrink-0 w-full grid grid-cols-1 md:grid-cols-3 gap-6 px-2"
              style={{ width: `${100 / totalSlides}%` }}
            >
              {items
                .slice(slideIndex * itemsPerSlide, (slideIndex + 1) * itemsPerSlide)
                .map((item, cardIndex) => (
                  <div 
                    key={item.id} 
                    className="group relative bg-card rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
                    style={{ animationDelay: `${cardIndex * 100}ms` }}
                  >
                    {/* Image */}
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    
                    {/* Content */}
                    <div className="p-4">
                      <h3 className="font-medium text-card-foreground mb-2 line-clamp-1">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>

      {/* Dot Indicators */}
      {totalSlides > 1 && (
        <div className="flex justify-center mt-6 space-x-2">
          {Array.from({ length: totalSlides }, (_, index) => (
            <button
              key={index}
              onClick={() => handleDotClick(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 hover:scale-125 ${
                currentSlide === index 
                  ? 'bg-primary scale-110' 
                  : 'bg-muted-foreground/40 hover:bg-muted-foreground/60'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};