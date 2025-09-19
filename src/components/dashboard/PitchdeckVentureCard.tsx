import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Building2,
  BarChart,
  HandCoins,
  Briefcase,
  Proportions,
  MoreVertical,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { VentureCardPopup } from './VentureCardPopup';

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

interface PitchdeckVentureCardProps {
  id: string;
  ventureName: string;
  logoUrl?: string;
  category: string;
  description?: string;
  marketShare: string;
  stage: string;
  ask: string;
  equityRange?: string;
  backgroundColor: string;
  createdAt: string;
  userId?: string;
  allVentureCards?: PitchdeckSlide[];
  onDelete?: () => void;
}

export const PitchdeckVentureCard: React.FC<PitchdeckVentureCardProps> = ({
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
  userId,
  allVentureCards = [],
  onDelete,
}) => {
  const { user } = useAuth();
  // Always show the default pitch deck data - making it visible for all users
  const shouldShowCard = true;
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  
  const isOwner = user?.id === userId;

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't open popup if clicking on dropdown menu
    if ((e.target as HTMLElement).closest('[data-dropdown-menu]')) {
      return;
    }
    setIsPopupOpen(true);
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
  };

  const handleConnect = () => {
    console.log('Connect clicked for venture:', ventureName);
    // Add your connect logic here
  };

  const handleDelete = () => {
    const confirmed = window.confirm('Are you sure you want to delete this pitch deck card? This action cannot be undone.');
    if (confirmed && onDelete) {
      onDelete();
    }
  };

  // Don't render if card should not be shown
  if (!shouldShowCard) {
    return null;
  }

  return (
    <>
      <Card
        className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-3xl overflow-hidden group cursor-pointer max-w-sm relative"
        style={{ backgroundColor }}
        onClick={handleCardClick}
      >
        {/* Three-dot menu for owner */}
        {isOwner && (
          <div className="absolute top-3 right-3 z-10" data-dropdown-menu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 rounded-[20px] bg-white/70 text-block/70 hover:text-white hover:bg-block/20"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                  onClick={handleDelete}
                  className="text-red-600 focus:text-red-600 focus:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      <CardContent className="p-[0.45rem]">
        {/* Image Section */}
        <div className="w-full h-48 bg-gradient-to-b from-white/10 to-white/5 relative overflow-hidden rounded-[15px]">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`${ventureName} logo`}
              className="w-full h-full object-cover"
              onError={(e) => {
                console.error('Failed to load image:', logoUrl);
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                const fallback = target.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
          ) : null}
          <div
            className="w-full h-full flex items-center justify-center bg-white/20"
            style={{ display: logoUrl ? 'none' : 'flex' }}
          >
            <Building2 className="h-16 w-16 text-white/60" />
          </div>
        </div>

        {/* Content Section */}
        <div className="p-[0.45rem] text-white">
          {/* Header */}
          <div className="mb-4">
            <h3 className="text-xl font-bold mb-2 leading-tight">{ventureName}</h3>
            {/* <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
              {category}
            </Badge> */}
          </div>

          {/* Description */}
          {description && (
            <p className="text-white/90 text-sm mb-6 leading-relaxed">
              {description}
            </p>
          )}

          {/* Horizontal Metadata Row */}
          <div className="flex justify-between gap-[1rem] mb-6 flex-wrap">
            {/* Category */}
            <div className="flex items-start space-x-2 min-w-[100px]">
              <Briefcase className="h-4 w-4 text-white/70 mt-0.5" />
              <div>
                <p className="text-xs text-white/70 mb-1">Category</p>
                <p className="text-sm font-semibold text-white capitalize">{category}</p>
              </div>
            </div>

            {/* Equity Range */}
            <div className="flex items-start space-x-2 min-w-[100px]">
              <BarChart className="h-4 w-4 text-white/70 mt-0.5" />
              <div>
                <p className="text-xs text-white/70 mb-1">Equity Range</p>
                <p className="text-sm font-semibold text-white capitalize">{equityRange}</p>
              </div>
            </div>

            {/* Stage */}
            <div className="flex items-start space-x-2 min-w-[100px]">
              <Proportions className="h-4 w-4 text-white/70 mt-0.5" />
              <div>
                <p className="text-xs text-white/70 mb-1">Funding</p>
                <p className="text-sm font-semibold text-white capitalize">{stage}</p>
              </div>
            </div>
          </div>

          {/* Ask Section */}
          <div>
            <div className="flex items-start space-x-3">
              <div>
                <p className="text-sm font-medium leading-relaxed">{marketShare}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    {isPopupOpen && createPortal(
      <VentureCardPopup
        id={id}
        ventureName={ventureName}
        logoUrl={logoUrl}
        category={category}
        description={description}
        marketShare={marketShare}
        stage={stage}
        ask={ask}
        equityRange={equityRange}
        backgroundColor={backgroundColor}
        createdAt={createdAt}
        isOpen={isPopupOpen}
        onClose={handleClosePopup}
        onConnect={handleConnect}
        onDelete={onDelete}
        userId={userId}
        ventureCards={allVentureCards.map(card => ({
          id: card.id,
          ventureName: card.venture_name,
          logoUrl: card.logo_url,
          category: card.category,
          description: card.description,
          marketShare: card.market_share,
          stage: card.stage,
          ask: card.ask,
          equityRange: card.equity_range,
          backgroundColor: card.background_color
        }))}
      />,
      document.body
    )}
  </>
  );
};
