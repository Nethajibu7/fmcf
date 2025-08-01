import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { FounderProfileDeepDiveModal } from './FounderProfileDeepDiveModal';

interface ProfileProgressCircleProps {
  size?: number;
  strokeWidth?: number;
  onComplete?: () => void;
}

export const ProfileProgressCircle: React.FC<ProfileProgressCircleProps> = ({
  size = 50,
  strokeWidth = 3,
  onComplete
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [progress, setProgress] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasShownToast, setHasShownToast] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    if (!user) return;

  const calculateProgress = async () => {
      try {
        // Check various profile completion factors
        let completedFields = 0;
        const totalFields = 8; // Updated total fields to check

        // Check if user has basic profile info
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name, tagline, avatar_url, location_city, role')
          .eq('id', user.id)
          .single();

        // Check if user has onboarding data
        const { data: onboardingData } = await supabase
          .from('onboarding_data')
          .select('full_name, phone_number, role')
          .eq('user_id', user.id)
          .single();

        // Check if user has profile progress data
        const { data: extendedData } = await supabase
          .from('founder_profileprogresscircle')
          .select('startup_stage, quick_pitch, market_tested, is_complete')
          .eq('user_id', user.id)
          .maybeSingle();

        // Count completed fields
        if (profileData?.full_name || onboardingData?.full_name) completedFields++;
        if (profileData?.tagline) completedFields++;
        if (profileData?.avatar_url) completedFields++;
        if (profileData?.location_city) completedFields++;
        if (onboardingData?.phone_number) completedFields++;
        
        // Extended profile fields
        if (extendedData?.startup_stage) completedFields++;
        if (extendedData?.quick_pitch) completedFields++;
        if (extendedData?.market_tested) completedFields++;

        // Check if user has completed questionnaire
        const { data: questionnaireData } = await supabase
          .from('questionnaire_responses')
          .select('completed_at')
          .eq('user_id', user.id)
          .eq('questionnaire_type', 'onboarding')
          .single();

        // Check localStorage for permanent completion
        const storedCompletion = localStorage.getItem(`profile_complete_${user.id}`);
        
        // Check if profile has required fields completed
        const hasRequiredFields = extendedData && 
          extendedData.startup_stage && 
          extendedData.quick_pitch && 
          extendedData.market_tested;
        
        // Base progress: 70% for registration and basic onboarding
        let baseProgress = 70;
        
        // Check if profile is marked as complete
        if (extendedData?.is_complete || questionnaireData?.completed_at || storedCompletion === 'true' || hasRequiredFields) {
          baseProgress = 100;
        }

        // Calculate field completion as part of the base 70%
        const fieldCompletionPercentage = (completedFields / totalFields) * 70;
        const finalProgress = (extendedData?.is_complete || questionnaireData?.completed_at || storedCompletion === 'true' || hasRequiredFields) ? 100 : Math.max(fieldCompletionPercentage, 70);
        
        const newProgress = Math.round(finalProgress);
        
        // Animate the progress
        setIsAnimating(true);
        setTimeout(() => {
          setProgress(newProgress);
        }, 100);

        setTimeout(() => {
          setIsAnimating(false);
          
          // Show friendly toast if profile is incomplete and hasn't been shown yet
          if (newProgress < 100 && !hasShownToast) {
            setHasShownToast(true);
            toast({
              title: "✨ Profile Incomplete",
              description: "Your profile isn't complete yet. Please complete it!",
              duration: 3000,
            });
          }
        }, 1000);

      } catch (error) {
        console.error('Error calculating progress:', error);
        setProgress(60); // Fallback to 60%
      }
    };

    calculateProgress();
  }, [user, refreshTrigger]);

  const handleCircleClick = async () => {
    // Check if profile is actually complete in the database
    if (!user) return;
    
    try {
      const { data: extendedData } = await supabase
        .from('founder_profileprogresscircle')
        .select('is_complete')
        .eq('user_id', user.id)
        .maybeSingle();
      
      // Check localStorage for permanent completion
      const storedCompletion = localStorage.getItem(`profile_complete_${user.id}`);
      
      // Only open modal if profile is not marked as complete in DB or localStorage
      if (!extendedData?.is_complete && storedCompletion !== 'true') {
        setIsModalOpen(true);
      }
    } catch (error) {
      // If there's an error or no data, assume profile is incomplete and open modal
      setIsModalOpen(true);
    }
  };

  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  // Check localStorage for permanent completion and hide circle
  const storedCompletion = localStorage.getItem(`profile_complete_${user?.id}`);
  if (progress === 100 || storedCompletion === 'true') {
    return null;
  }

  return (
    <>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div 
              className="relative inline-flex items-center justify-center cursor-pointer group"
              onClick={handleCircleClick}
            >
            <svg
              width={size}
              height={size}
              className="transform -rotate-90 transition-transform duration-300 hover:scale-105"
            >
              {/* Background circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke="#E5E7EB"
                strokeWidth={strokeWidth}
              />
              
              {/* Progress circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke="#4876F2"
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className={`transition-all duration-1000 ease-out ${
                  isAnimating ? 'animate-pulse' : ''
                }`}
                style={{
                  filter: progress === 100 ? 'drop-shadow(0 0 8px #4876F2)' : 'none'
                }}
              />
            </svg>
            
            {/* Center content */}
            <div className="absolute inset-0 flex items-center justify-center">
              {progress === 100 ? (
                <div className="flex items-center justify-center w-6 h-6 bg-[#4876F2] rounded-full animate-scale-in">
                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                </div>
              ) : (
                <span className="text-xs font-semibold text-gray-700">
                  {progress}%
                </span>
              )}
            </div>
          </div>
        </TooltipTrigger>
        
        {progress < 100 && (
          <TooltipContent 
            side="bottom" 
            className="bg-white border border-gray-200 text-gray-800 shadow-lg animate-fade-in"
          >
            <div className="flex items-center gap-2 text-sm">
              <span className="text-lg">😊</span>
              <span>Your profile isn't complete yet. Please complete it!</span>
            </div>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>

    <FounderProfileDeepDiveModal
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
      onComplete={() => {
        setRefreshTrigger(prev => prev + 1);
        // Store completion status in localStorage for permanent persistence
        if (user) {
          localStorage.setItem(`profile_complete_${user.id}`, 'true');
        }
        // Call the parent callback to update dashboard
        onComplete?.();
      }}
    />
  </>
  );
};