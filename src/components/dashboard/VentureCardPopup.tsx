
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Building2,
  BarChart,
  HandCoins,
  Briefcase,
  Proportions,
  X,
  Link,
  User,
  Mail,
  MessageCircle,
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
  isConnected?: boolean;
}

export const VentureCardPopup: React.FC<VentureCardPopupProps> = ({
  ventureName,
  logoUrl,
  category,
  description,
  marketShare,
  stage,
  ask,
  isOpen,
  onClose,
  onConnect,
  isConnected = false,
}) => {
  const [showForm, setShowForm] = useState(!isConnected);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  if (!isOpen) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    setShowForm(false);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="relative w-full max-w-sm mx-auto animate-scale-in">
        {/* Main Card with Gradient Background */}
        <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-purple-600 rounded-[28px] shadow-[0_20px_40px_-8px_rgba(0,0,0,0.3)] overflow-hidden">
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 z-10 w-10 h-10 bg-black/20 hover:bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Logo/Image Section */}
          <div className="bg-black/80 rounded-t-[28px] p-8 flex flex-col items-center justify-center min-h-[200px]">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${ventureName} logo`}
                className="w-20 h-20 object-contain rounded-xl bg-white/10 p-3 mb-4"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className="w-20 h-20 flex items-center justify-center bg-gradient-to-br from-yellow-400 to-green-500 rounded-xl mb-4"
              style={{ display: logoUrl ? 'none' : 'flex' }}
            >
              <Building2 className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">{ventureName}</h2>
          </div>

          {/* Content Section */}
          <div className="p-6 text-white space-y-6">
            
            {showForm ? (
              /* Connection Form for Non-Connected Users */
              <>
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold text-white mb-2">Connect to View Details</h3>
                  <p className="text-white/80 text-sm">Fill out this form to connect with {ventureName} and view their pitch deck.</p>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div>
                    <label className="flex items-center space-x-2 text-sm text-white/70 mb-2">
                      <User className="h-4 w-4" />
                      <span>Your Name</span>
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter your full name"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                      required
                    />
                  </div>

                  <div>
                    <label className="flex items-center space-x-2 text-sm text-white/70 mb-2">
                      <Mail className="h-4 w-4" />
                      <span>Email Address</span>
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="Enter your email"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                      required
                    />
                  </div>

                  <div>
                    <label className="flex items-center space-x-2 text-sm text-white/70 mb-2">
                      <MessageCircle className="h-4 w-4" />
                      <span>Message</span>
                    </label>
                    <Textarea
                      value={formData.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      placeholder="Why are you interested in connecting?"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/50 min-h-[80px]"
                      required
                    />
                  </div>

                  <div className="flex justify-center space-x-4 pt-4">
                    <Button
                      type="button"
                      onClick={onClose}
                      variant="outline"
                      className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="bg-white text-gray-900 hover:bg-white/90"
                    >
                      Connect & View
                    </Button>
                  </div>
                </form>
              </>
            ) : (
              /* Venture Details for Connected Users - Based on Reference Design */
              <>
                {/* Category Badge */}
                <div className="flex justify-center mb-4">
                  <Badge className="bg-white/20 text-white border-white/30 px-4 py-1">
                    {category}
                  </Badge>
                </div>

                {/* Description */}
                {description && (
                  <div className="text-center mb-6">
                    <p className="text-white/90 text-sm leading-relaxed">
                      {description}
                    </p>
                  </div>
                )}

                {/* Metadata Grid - Matching Reference Design */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Briefcase className="h-4 w-4 text-white/70" />
                    </div>
                    <p className="text-xs text-white/70 mb-1">Category</p>
                    <p className="text-sm font-semibold text-white">{category}</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <BarChart className="h-4 w-4 text-white/70" />
                    </div>
                    <p className="text-xs text-white/70 mb-1">Market Share</p>
                    <p className="text-sm font-semibold text-white">{marketShare}</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Proportions className="h-4 w-4 text-white/70" />
                    </div>
                    <p className="text-xs text-white/70 mb-1">Stage</p>
                    <p className="text-sm font-semibold text-white">{stage}</p>
                  </div>
                </div>

                {/* Ask Section */}
                <div className="bg-white/10 rounded-2xl p-4 mb-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <HandCoins className="h-4 w-4 text-white/80" />
                    <span className="text-sm text-white/70 font-medium">Ask</span>
                  </div>
                  <p className="text-sm text-white/95 leading-relaxed">{ask}</p>
                </div>

                {/* Bottom Action Buttons */}
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={onConnect}
                    className="flex-1 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full py-3 px-6 flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl border border-white/20"
                  >
                    <Link className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">Connect</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
