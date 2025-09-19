import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ProfileProgressCircle } from './ProfileProgressCircle';
import { FounderProfileDeepDiveModal } from './FounderProfileDeepDiveModal';
import { ConnectionRecommendationsModal } from './ConnectionRecommendationsModal';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface FirstTimeProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FirstTimeProfileModal: React.FC<FirstTimeProfileModalProps> = ({
  isOpen,
  onClose
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [progress, setProgress] = useState<number>(0);
  const [pendingTasks, setPendingTasks] = useState<string[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [showDeepDiveModal, setShowDeepDiveModal] = useState(false);
  const [showRecommendationsModal, setShowRecommendationsModal] = useState(false);

  useEffect(() => {
    if (!user || !isOpen) return;

    const checkProfileProgress = async () => {
      try {
        let completedTasks = 0;
        const totalTasks = 5;
        const pending: string[] = [];

        // Check onboarding completion
        const { data: onboardingData } = await supabase
          .from('onboarding_data')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (onboardingData?.full_name && onboardingData?.phone_number) {
          completedTasks++;
        } else {
          pending.push('Complete your basic profile information');
        }

        // Check questionnaire completion
        const { data: questionnaireData } = await supabase
          .from('questionnaire_responses')
          .select('completed_at')
          .eq('user_id', user.id);

        if (questionnaireData && questionnaireData.length > 0) {
          completedTasks++;
        } else {
          pending.push('Complete your role-specific questionnaire');
        }

        // Check profile details
        const { data: profileData } = await supabase
          .from('profiles')
          .select('tagline, avatar_url, location_city')
          .eq('id', user.id)
          .single();

        if (profileData?.tagline) {
          completedTasks++;
        } else {
          pending.push('Add a compelling tagline to your profile');
        }

        if (profileData?.avatar_url) {
          completedTasks++;
        } else {
          pending.push('Upload a profile picture');
        }

        if (profileData?.location_city) {
          completedTasks++;
        } else {
          pending.push('Add your location information');
        }

        const progressPercentage = (completedTasks / totalTasks) * 100;
        setProgress(progressPercentage);
        setPendingTasks(pending);
        setIsComplete(progressPercentage === 100);

      } catch (error) {
        console.error('Error checking profile progress:', error);
      }
    };

    checkProfileProgress();
  }, [user, isOpen]);

  const handleContinue = () => {
    setShowDeepDiveModal(true);
    onClose();
  };

  const handleDeepDiveComplete = () => {
    setShowDeepDiveModal(false);
    setShowRecommendationsModal(true); // Show recommendations after deep dive
    toast({
      title: "Profile completed successfully!",
      description: "Here are some connection recommendations for you!",
    });
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={() => {}}>
        <DialogContent 
          className="sm:max-w-lg w-full mx-4 p-0 gap-0 rounded-3xl border-0 shadow-2xl overflow-hidden max-h-[90vh]"
          hideCloseButton
        >
          <div className="p-8 space-y-6 overflow-y-auto max-h-[85vh]">
            <DialogHeader className="text-center">
              <div className="flex justify-center mb-4">
                <ProfileProgressCircle size={80} strokeWidth={4} />
              </div>
              <DialogTitle className="text-2xl font-bold text-gray-900">
                {isComplete ? "Profile Complete! 🎉" : "Complete Your Profile"}
              </DialogTitle>
              <DialogDescription className="text-lg text-gray-600">
                {isComplete 
                  ? "Your profile is fully set up and ready to go!"
                  : `You're ${Math.round(progress)}% complete. Finish these steps to maximize your connections.`
                }
              </DialogDescription>
            </DialogHeader>

            {!isComplete && (
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-orange-500" />
                  Pending Tasks:
                </h3>
                <div className="space-y-3">
                  {pendingTasks.map((task, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                      <AlertCircle className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{task}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isComplete && (
              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-full border border-green-200">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">All tasks completed!</span>
                </div>
                <p className="text-gray-600">
                  You're all set to start connecting with other founders, co-founders, and investors.
                </p>
              </div>
            )}

            <Button 
              onClick={handleContinue} 
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg shadow-lg"
            >
              {isComplete ? "Start Exploring Dashboard" : "Complete My Profile"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      
      <FounderProfileDeepDiveModal
        isOpen={showDeepDiveModal}
        onClose={() => setShowDeepDiveModal(false)}
        onComplete={handleDeepDiveComplete}
      />
      
      <ConnectionRecommendationsModal
        isOpen={showRecommendationsModal}
        onClose={() => setShowRecommendationsModal(false)}
      />
    </>
  );
};