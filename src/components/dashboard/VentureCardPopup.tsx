import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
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
  Phone,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useConnectionStatus } from '@/hooks/useConnectionStatus';
import { supabase } from '@/integrations/supabase/client';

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
  userId: string;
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
  userId,
}) => {
  const { user } = useAuth();
  const { isConnected } = useConnectionStatus(userId);
  const [showForm, setShowForm] = useState(!isConnected);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    interest: ''
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.interest) {
      toast({
        title: "Form Incomplete",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }
    
    toast({
      title: "Thank you!",
      description: "Your information has been submitted. You can now view the pitch deck.",
    });
    setShowForm(false);
  };

  const handleConnect = async () => {
    if (!user || !userId) return;

    try {
      const { error } = await supabase
        .from('connections')
        .insert({
          requester_id: user.id,
          recipient_id: userId,
          status: 'pending'
        });

      if (error) {
        console.error('Error creating connection:', error);
        toast({
          title: "Connection Error",
          description: "Failed to send connection request. Please try again.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Connection Request Sent!",
          description: "Your connection request has been sent successfully.",
        });
        onConnect();
        onClose();
      }
    } catch (error) {
      console.error('Error creating connection:', error);
      toast({
        title: "Connection Error", 
        description: "Failed to send connection request. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (!isOpen) return null;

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
            
            {/* Show Form for Non-Connected Users */}
            {showForm && !isConnected ? (
              <div className="space-y-4">
                <div className="text-center">
                  <h2 className="text-xl font-bold text-white mb-2">Get Access to {ventureName}</h2>
                  <p className="text-white/80 text-sm">Please fill out this form to view the pitch deck details</p>
                </div>
                
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="space-y-3">
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-white/70" />
                      <input
                        type="text"
                        placeholder="Full Name *"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
                        required
                      />
                    </div>
                    
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-white/70" />
                      <input
                        type="email"
                        placeholder="Email Address *"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
                        required
                      />
                    </div>
                    
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-white/70" />
                      <input
                        type="tel"
                        placeholder="Phone Number"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
                      />
                    </div>
                    
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 h-4 w-4 text-white/70" />
                      <input
                        type="text"
                        placeholder="Company Name"
                        value={formData.company}
                        onChange={(e) => setFormData({...formData, company: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
                      />
                    </div>
                    
                    <textarea
                      placeholder="Why are you interested in this venture? *"
                      value={formData.interest}
                      onChange={(e) => setFormData({...formData, interest: e.target.value})}
                      className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 resize-none"
                      rows={3}
                      required
                    />
                  </div>
                  
                  <button
                    type="submit"
                    className="w-full py-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl font-medium text-white transition-all duration-200 shadow-lg hover:shadow-xl border border-white/20"
                  >
                    View Pitch Deck
                  </button>
                </form>
              </div>
            ) : (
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
              </>
            )}

            {/* Bottom Action Buttons */}
            <div className="flex justify-center space-x-4 pt-2">
              <button
                onClick={onClose}
                className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20"
              >
                <X className="h-5 w-5" />
              </button>
              
              {!isConnected && !showForm && (
                <button
                  onClick={handleConnect}
                  className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20"
                >
                  <Link className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};