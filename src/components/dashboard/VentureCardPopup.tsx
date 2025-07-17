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
    setShowForm(false); // Show venture details after form submission
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="relative w-full max-w-sm mx-auto animate-scale-in">
        {/* Main Card with Gradient Background */}
        <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-purple-600 rounded-[28px] shadow-[0_20px_40px_-8px_rgba(0,0,0,0.3)] overflow-hidden">
          
          {/* Logo/Image Section */}
          <div className="bg-black/80 rounded-t-[28px] p-6 flex items-center justify-center min-h-[180px]">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${ventureName} logo`}
                className="w-16 h-16 object-contain rounded-xl bg-white/10 p-2"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className="w-16 h-16 flex items-center justify-center bg-white/10 rounded-xl"
              style={{ display: logoUrl ? 'none' : 'flex' }}
            >
              <Building2 className="h-8 w-8 text-white/80" />
            </div>
          </div>

          {/* Content Section */}
          <div className="p-6 text-white space-y-6">
            
            {showForm ? (
              /* Connection Form for Non-Connected Users */
              <>
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-white mb-2">Connect to View Details</h2>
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
              /* Venture Details for Connected Users */
              <>
                {/* Title */}
                <div>
                  <h2 className="text-xl font-bold text-white mb-1">{ventureName}</h2>
                  {description && (
                    <p className="text-white/80 text-sm leading-relaxed">
                      {description}
                    </p>
                  )}
                </div>

                {/* Metadata with Icons */}
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Briefcase className="h-4 w-4 text-white/70" />
                    <span className="text-sm text-white/70">Category</span>
                    <span className="text-sm font-medium text-white">{category}</span>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <BarChart className="h-4 w-4 text-white/70" />
                    <span className="text-sm text-white/70">Market Share</span>
                    <span className="text-sm font-medium text-white">{marketShare}</span>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Proportions className="h-4 w-4 text-white/70" />
                    <span className="text-sm text-white/70">Stage</span>
                    <span className="text-sm font-medium text-white">{stage}</span>
                  </div>
                </div>

                {/* Ask Section */}
                <div className="bg-white/10 rounded-2xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <HandCoins className="h-4 w-4 text-white/80" />
                    <span className="text-sm text-white/70 font-medium">Ask</span>
                  </div>
                  <p className="text-sm text-white/95 leading-relaxed">{ask}</p>
                </div>

                {/* Bottom Action Buttons */}
                <div className="flex justify-center space-x-4 pt-2">
                  <button
                    onClick={onClose}
                    className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  
                  <button
                    onClick={onConnect}
                    className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20"
                  >
                    <Link className="h-5 w-5" />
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