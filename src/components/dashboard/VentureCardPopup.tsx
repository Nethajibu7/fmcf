import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  BarChart,
  HandCoins,
  Briefcase,
  Proportions,
  X,
  Link,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface VentureCard {
  id: string;
  ventureName: string;
  logoUrl?: string;
  category: string;
  description?: string;
  marketShare: string;
  stage: string;
  ask: string;
  equityRange: string;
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
  equityRange: string;
  backgroundColor: string;
  createdAt: string;
  isOpen: boolean;
  onClose: () => void;
  onConnect: () => void;
  ventureCards?: VentureCard[];
  userId?: string;
  onDelete?: () => void;
}

export const VentureCardPopup: React.FC<VentureCardPopupProps> = ({
  id,
  ventureName,
  logoUrl,
  category,
  description,
  marketShare,
  stage,
  ask,
  equityRange,
  backgroundColor,
  createdAt,
  isOpen,
  onClose,
  onConnect,
  ventureCards = [],
  userId,
  onDelete,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [hasConnection, setHasConnection] = useState<boolean>(false);
  const [connectionStatus, setConnectionStatus] = useState<'none' | 'pending' | 'accepted'>('none');
  const [isTransitioning, setIsTransitioning] = React.useState(false);
  const [showDeleteMenu, setShowDeleteMenu] = useState(false);

  // Check connection status
  useEffect(() => {
    const checkConnectionStatus = async () => {
      if (!user || !userId || user.id === userId) return;

      try {
        const { data, error } = await supabase
          .from('connections')
          .select('status')
          .or(`and(requester_id.eq.${user.id},recipient_id.eq.${userId}),and(requester_id.eq.${userId},recipient_id.eq.${user.id})`)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error checking connection:', error);
          return;
        }

        if (data) {
          const status = data.status as 'none' | 'pending' | 'accepted';
          setConnectionStatus(status);
          setHasConnection(status === 'accepted');
        } else {
          setConnectionStatus('none');
          setHasConnection(false);
        }
      } catch (error) {
        console.error('Error checking connection status:', error);
      }
    };

    if (isOpen) {
      checkConnectionStatus();
    }
  }, [user, userId, isOpen]);

  const handleConnect = async () => {
    if (!user || !userId || user.id === userId) {
      onConnect();
      return;
    }

    try {
      const { error } = await supabase
        .from('connections')
        .insert({
          requester_id: user.id,
          recipient_id: userId,
          status: 'pending',
        });

      if (error) {
        console.error('Error sending connection request:', error);
        toast({
          title: 'Error',
          description: 'Failed to send connection request. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      setConnectionStatus('pending');
      toast({
        title: 'Connection Request Sent! 🤝',
        description: 'Your connection request has been sent.',
        variant: 'default',
      });
      
      onConnect();
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (!user || !onDelete) return;

    try {
      const { error } = await supabase
        .from('pitchdeck_slides')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        toast({
          title: 'Error',
          description: 'Failed to delete venture card. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Success',
        description: 'Venture card deleted successfully.',
      });
      
      onDelete();
      onClose();
    } catch (error) {
      console.error('Error deleting venture card:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    }
  };

  if (!isOpen) return null;

  // Use provided venture cards - these are the real cards to display
  const displayCards = ventureCards.length > 0 ? ventureCards : [{
    id,
    ventureName,
    logoUrl,
    category,
    description,
    marketShare,
    stage,
    ask,
    equityRange,
    backgroundColor
  }];

  // Find the index of the clicked card and start with it
  const clickedCardIndex = displayCards.findIndex(card => card.id === id);
  const [currentCardIndex, setCurrentCardIndex] = React.useState(clickedCardIndex >= 0 ? clickedCardIndex : 0);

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

  const handlePreviousCard = () => {
    if (!isTransitioning && displayCards.length > 1) {
      setIsTransitioning(true);
      setCurrentCardIndex((prev) => (prev - 1 + displayCards.length) % displayCards.length);
      setTimeout(() => setIsTransitioning(false), 600);
    }
  };

  const handleNextCard = () => {
    if (!isTransitioning && displayCards.length > 1) {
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

      {/* Navigation Arrow Buttons */}
      {displayCards.length > 1 && (
        <>
          {/* Left Arrow Button */}
          <button
            onClick={handlePreviousCard}
            disabled={isTransitioning}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 md:w-14 md:h-14 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20 group disabled:opacity-50 disabled:cursor-not-allowed animate-fade-in"
            style={{ animationDelay: "1.3s" }}
          >
            <ChevronLeft className="h-6 w-6 md:h-7 md:w-7 group-hover:-translate-x-0.5 transition-transform duration-200" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={handleNextCard}
            disabled={isTransitioning}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 md:w-14 md:h-14 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20 group disabled:opacity-50 disabled:cursor-not-allowed animate-fade-in"
            style={{ animationDelay: "1.3s" }}
          >
            <ChevronRight className="h-6 w-6 md:h-7 md:w-7 group-hover:translate-x-0.5 transition-transform duration-200" />
          </button>
        </>
      )}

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
        
        {/* Main Card with Background Color */}
        <div 
          className="relative rounded-[28px] shadow-[0_25px_50px_-8px_rgba(0,0,0,0.4)] overflow-hidden transform hover:scale-[1.02] transition-transform duration-300"
          style={{ backgroundColor: currentCard.backgroundColor }}
        >
          
          {/* Logo/Image Section with Menu */}
          <div className="bg-black/80 rounded-t-[28px] p-3 flex items-center justify-center min-h-[180px] relative">
            {/* Three-dot menu - only show for own ventures */}
            {user && userId && user.id === userId && (
              <div className="absolute top-3 right-3 z-10">
                {/* <button
                  onClick={() => setShowDeleteMenu(!showDeleteMenu)}
                  className="w-8 h-8 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200"
                >
                  <MoreVertical className="h-4 w-4" />
                </button> */}
                {showDeleteMenu && (
                  <div className="absolute right-0 top-full mt-2 bg-background border border-border rounded-lg shadow-lg p-1 z-50">
                    <button
                      onClick={handleDelete}
                      className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            )}
            {currentCard.logoUrl ? (
              <img
                src={currentCard.logoUrl}
                alt={`${currentCard.ventureName} logo`}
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
                display: currentCard.logoUrl ? 'none' : 'flex',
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
                  <span className="text-sm text-white/70">Equity Range</span>
                  <span className="text-sm font-medium text-white">{currentCard.equityRange} </span>
                </div>
              </div>
            
              <div className="flex items-start space-x-2">
                <Proportions className="h-4 w-4 text-white/70 mt-1" />
                <div className="flex flex-col">
                  <span className="text-sm text-white/70">Funding</span>
                  <span className="text-sm font-medium text-white">{currentCard.stage}</span>
                </div>
              </div>
            </div>

            {/* Ask Section */}
            <div>
              <div className="flex items-center space-x-2 mb-2">
              </div>
              <p className="text-sm text-white/95 leading-relaxed">{currentCard.marketShare}</p>
            </div>

            {/* Bottom Action Buttons */}
            <div className="flex justify-around space-x-4 pt-2 animate-fade-in" style={{ animationDelay: "1.2s" }}>
              <button
                onClick={onClose}
                className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20 group"
              >
                <X className="h-5 w-5 group-hover:rotate-90 transition-transform duration-200" />
              </button>
              
               {/* Conditionally render connect button based on connection status */}
               {connectionStatus === 'none' && user && userId && user.id !== userId && (
                 <button
                   onClick={handleConnect}
                   className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20 group"
                 >
                   <svg xmlns="http://www.w3.org/2000/svg" width="38" height="18" viewBox="0 0 38 18" fill="none" className="h-5 w-5 group-hover:rotate-12 transition-transform duration-200">
                     <path d="M8.30525 13.2517C8.9702 13.1289 9.65751 12.8917 10.3672 12.5261C12.538 11.1028 13.6388 9.23853 13.6388 6.98916V6.74636C13.6388 5.69424 13.3539 4.64491 12.7811 3.6207C11.3786 1.47738 9.54296 0.388977 7.32179 0.388977H6.99211C5.9416 0.388977 4.8799 0.690381 3.8238 1.29598C1.73674 2.69974 0.677848 4.51653 0.677848 6.69892V7.0394C0.677848 8.08035 0.976793 9.14085 1.5719 10.2041C2.74255 11.9288 4.1926 12.9475 5.8913 13.2489C5.00843 13.3828 4.12554 13.701 3.24267 14.2033C1.77027 15.194 0.7449 16.355 0.177734 17.6806H2.91857C3.93276 16.2378 5.27943 15.5178 6.96137 15.5178H7.14297C7.65706 15.5178 8.22143 15.6182 8.80256 15.808C9.88102 16.2992 10.6913 16.9215 11.2445 17.6806H13.8819C13.7729 17.4099 13.6388 17.1476 13.4908 16.8797C12.1022 14.7587 10.37 13.5559 8.30525 13.2545V13.2517ZM3.01356 6.95288V6.78264C3.01356 6.37519 3.09458 5.91192 3.25663 5.39842C4.13392 3.60674 5.38281 2.73323 7.07872 2.73323H7.23797C7.64867 2.73323 8.10409 2.81137 8.57905 2.95928C10.4119 3.7993 11.3031 5.06074 11.3031 6.81613V6.90265C11.3031 7.42731 11.1914 7.96593 10.9818 8.48781C10.1185 10.1539 8.86123 10.9967 7.23797 10.9967H7.07872C6.67081 10.9967 6.2126 10.9214 5.67896 10.7651C3.88527 9.88878 3.01356 8.6413 3.01356 6.95009V6.95288Z" fill="white"/>
                     <path d="M37.2846 16.8794C35.896 14.7585 34.1638 13.5556 32.0963 13.2542C32.7612 13.1314 33.4485 12.8942 34.1582 12.5286C36.3291 11.1053 37.4299 9.24109 37.4299 6.99172V6.74893C37.4299 5.6968 37.1449 4.64747 36.5721 3.62326C35.1696 1.47994 33.334 0.391541 31.1156 0.391541H30.7859C29.7354 0.391541 28.6737 0.692944 27.6176 1.29854C25.5306 2.7023 24.4717 4.5191 24.4717 6.70148V7.04196C24.4717 8.08292 24.7706 9.14341 25.3657 10.2067C26.5364 11.9314 27.9864 12.95 29.6851 13.2514C28.8022 13.3854 27.9194 13.7035 27.0393 14.2059C25.5613 15.1966 24.5415 16.3576 23.9688 17.6832H26.7096C27.7238 16.2404 29.0732 15.5203 30.7524 15.5203H30.934C31.4537 15.5203 32.0125 15.6208 32.5992 15.8106C33.6776 16.3018 34.4879 16.9241 35.0411 17.6832H37.6785C37.564 17.4125 37.4354 17.1501 37.2874 16.8822L37.2846 16.8794ZM26.8074 6.95265V6.78242C26.8074 6.37775 26.8884 5.91169 27.0504 5.39819C27.9277 3.60651 29.1766 2.733 30.8725 2.733H31.0318C31.4425 2.733 31.9007 2.81114 32.3729 2.95905C34.2057 3.79908 35.0969 5.06051 35.0969 6.81591V6.90242C35.0969 7.42709 34.9852 7.96571 34.7756 8.48758C33.9123 10.1537 32.655 10.9965 31.0318 10.9965H30.8725C30.4646 10.9965 30.0064 10.9211 29.4728 10.7649C27.6791 9.88855 26.8074 8.64107 26.8074 6.94986V6.95265Z" fill="white"/>
                     <path d="M24.5915 11.2004C24.7479 11.1139 24.8066 10.9185 24.72 10.7595L24.0411 9.512C23.9992 9.43665 23.9293 9.38083 23.8483 9.35572C23.7645 9.3306 23.6779 9.33897 23.5996 9.38362L17.6123 12.7381V2.73321H23.6918C23.8204 2.73321 23.8986 2.65506 23.8986 2.53227V0.561982C23.8986 0.525702 23.8846 0.402908 23.7086 0.375H15.4414C15.338 0.375 15.2626 0.436397 15.2402 0.561982V17.5913C15.2402 17.7169 15.3157 17.7922 15.4414 17.7922H17.4111C17.5368 17.7922 17.6123 17.7169 17.6123 17.5913V15.1019L24.5915 11.2004Z" fill="white"/>
                   </svg>
                 </button>
               )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};