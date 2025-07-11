
import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
}) => {
  const handleSubscribe = (plan: 'silver' | 'gold') => {
    console.log(`Subscribing to ${plan} plan`);
    // TODO: Implement subscription logic
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 bg-gradient-to-b from-blue-400 via-blue-500 to-blue-600 border-none overflow-hidden">
        {/* Background overlay with same image as CTA section */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: "url('https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/2028b4762eaf8796df0df864b7396b177aa3371a?placeholderIfAbsent=true')"
          }}
        />
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4 text-white" />
        </button>

        <div className="relative z-10 p-6 text-center text-white ">
          {/* Header */}
          <DialogHeader className="space-y-4 mb-6">
          <div className="inline-block justify-center">
            <button
              type="button"
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full text-sm font-semibold text-white uppercase tracking-wide"
            >
              Unlock Potential
            </button>
          </div>

            
            <DialogTitle className="text-4xl font-bold text-white">
              UPGRADE
            </DialogTitle>
            
            <p className="text-lg text-white/90">
              Get this exclusive limited offer!
            </p>
          </DialogHeader>

          {/* Go Premium text */}
          <div className="mb-6">
            <p className="text-white/80 font-medium">Go Premium</p>
          </div>

          {/* Subscription Plans */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Silver Plan */}
            <div 
              className="bg-gray-800/80 backdrop-blur-sm rounded-2xl p-4 border border-cyan-400/50 cursor-pointer hover:border-cyan-400 transition-colors"
              onClick={() => handleSubscribe('silver')}
            >
              <div className="mb-3">
                <img 
                  src="/lovable-uploads/f90dce80-ee57-4e5d-a3aa-c15fa0aed237.png" 
                  alt="Silver logo" 
                  className="w-8 h-8 mx-auto"
                />
              </div>
              <div className="text-cyan-400 font-semibold text-sm mb-2">SILVER</div>
              <div className="text-white font-bold text-lg">$33.99</div>
              <div className="text-white/70 text-sm">/month</div>
            </div>

            {/* Gold Plan */}
            <div className="relative">
              {/* Best Value Badge */}
              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 z-20">
                <span className="bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  BEST VALUE
                </span>
              </div>
              
              <div 
                className="bg-yellow-600/80 backdrop-blur-sm rounded-2xl p-4 border border-yellow-400/70 cursor-pointer hover:border-yellow-400 transition-colors"
                onClick={() => handleSubscribe('gold')}
              >
                <div className="mb-3">
                  <img 
                    src="/lovable-uploads/31079f5e-2f59-4f91-b6fd-d4f03c26fcea.png" 
                    alt="Gold logo" 
                    className="w-8 h-8 mx-auto"
                  />
                </div>
                <div className="text-yellow-200 font-semibold text-sm mb-2">GOLD</div>
                <div className="text-white font-bold text-lg">$55.99</div>
                <div className="text-white/70 text-sm">/ year</div>
                <div className="text-white/60 text-xs mt-1">($4.67 / month)</div>
                <div className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full mt-2 inline-block">
                  -25%
                </div>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="space-y-3">
            <Button
              onClick={() => handleSubscribe('gold')}
              className="w-full bg-gradient-to-r from-purple-500 to-cyan-400 hover:from-purple-600 hover:to-cyan-500 text-white font-bold py-4 rounded-2xl text-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              SUBSCRIBE NOW
            </Button>
            
            <p className="text-white/60 text-xs">
              *billed annually. Cancel anytime.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
