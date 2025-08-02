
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

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md p-0 bg-gradient-to-b from-blue-400 via-blue-500 to-blue-600 border-none overflow-hidden">
        {/* Custom Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-50 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
          aria-label="Close modal"
        >
          <X className="w-4 h-4 text-gray-700 hover:text-gray-900 transition-colors" />
        </button>

        {/* Background overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: "url('https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/2028b4762eaf8796df0df864b7396b177aa3371a?placeholderIfAbsent=true')"
          }}
        />

        <div className="relative z-10 p-6 text-center text-white">
          {/* Header - Centered */}
          <DialogHeader className="space-y-4 mb-6">
            <div className="flex justify-center">
              <button
                type="button"
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full text-sm font-semibold text-white uppercase tracking-wide"
              >
                Unlock Potential
              </button>
            </div>

            <DialogTitle className="text-4xl font-bold text-white text-center">
              UPGRADE
            </DialogTitle>

            <p className="text-lg text-white/90 text-center">
              Get this exclusive limited offer!
            </p>
          </DialogHeader>

          {/* Go Premium text - Centered */}
          <div className="mb-6 text-center">
            <p className="text-white/80 font-medium">Go Premium</p>
          </div>

          {/* Subscription Plans */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Silver Plan */}
            <div 
              className="bg-gray-800/80 backdrop-blur-sm rounded-[7px] p-4 border border-cyan-400/50 cursor-pointer hover:border-cyan-400 transition-colors"
              onClick={() => handleSubscribe('silver')}
            >
              <div className="flex text-cyan-400 font-semibold text-sm mb-2">SILVER</div>
              <div className="text-white text-left font-bold text-lg">$33.99 /month</div>
            </div>

            {/* Gold Plan */}
            <div className="relative">
              {/* Best Value Badge */}
              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 z-20">
                <span className="bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-[7px]">
                  BEST VALUE
                </span>
              </div>

              <div 
                className="backdrop-blur-sm rounded-[7px] p-4 border border-white-400/70 cursor-pointer hover:border-yellow-400 transition-colors relative"
                onClick={() => handleSubscribe('gold')}
              >
                <div className="text-yellow-200 font-semibold text-sm mb-2 text-left">GOLD</div>
                <div className="flex items-center space-x-1 text-white">
                  <span className="font-bold text-lg">$55.99 /year</span>
                </div>
                <div className="text-white/60 text-xs mt-1 text-left">($4.67 / month)</div>
                
                {/* -25% badge positioned at bottom-right */}
                <div className="absolute bottom-2 right-2">
                  <div className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-[7px] absolute right-[-7px] bottom-[-9px]">
                    -25%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Button - Centered */}
          <div className="space-y-3 text-center">
            <Button
              onClick={() => handleSubscribe('gold')}
              className="w-full bg-gradient-to-r from-purple-500 to-cyan-400 hover:from-purple-600 hover:to-cyan-500 text-white font-bold py-4 rounded-2xl text-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              SUBSCRIBE NOW
            </Button>
            <p className="text-white/60 text-xs text-center">
              *billed annually. Cancel anytime.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
