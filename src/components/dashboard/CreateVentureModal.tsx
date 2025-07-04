
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, FileText } from 'lucide-react';
import { PitchdeckSlideModal } from './PitchdeckSlideModal';

interface CreateVentureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSlideCreated?: () => void;
}

export const CreateVentureModal: React.FC<CreateVentureModalProps> = ({
  open,
  onOpenChange,
  onSlideCreated,
}) => {
  const [pitchdeckModalOpen, setPitchdeckModalOpen] = useState(false);

  const handleNewVentureClick = () => {
    console.log('New Venture Card clicked');
    // Handle navigation or action for new venture creation
    onOpenChange(false);
  };

  const handlePitchDeckClick = () => {
    console.log('Pitch Deck Slide clicked');
    onOpenChange(false);
    setPitchdeckModalOpen(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md w-full mx-4 rounded-2xl border-0 shadow-2xl">
          <DialogHeader className="text-center pb-2">
            <DialogTitle className="text-2xl text-center font-semibold text-gray-900">
              Create New Venture
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-4 pb-2">
            {/* New Venture Card Option */}
            <Card 
              className="border-0 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100"
              onClick={handleNewVentureClick}
            >
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                      <Plus className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                      New Venture Card
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pitch Deck Slide Option */}
            <Card 
              className="border-0 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group bg-gradient-to-br from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100"
              onClick={handlePitchDeckClick}
            >
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                      <FileText className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-purple-700 transition-colors">
                      Pitch Deck Slide
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pitchdeck Slide Modal */}
      <PitchdeckSlideModal 
        open={pitchdeckModalOpen} 
        onOpenChange={setPitchdeckModalOpen}
        onSlideCreated={onSlideCreated}
      />
    </>
  );
};
