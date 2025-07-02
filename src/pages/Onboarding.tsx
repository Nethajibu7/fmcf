
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import OnboardingLogo from '@/components/onboarding/OnboardingLogo';
import ProgressIndicator from '@/components/onboarding/ProgressIndicator';
import OnboardingForm from '@/components/onboarding/OnboardingForm';
import OnboardingNavigation from '@/components/onboarding/OnboardingNavigation';

const Onboarding: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(2);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { signInWithGoogle, signInWithLinkedIn, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleConfirmDetails = async () => {
    if (!formData.fullName || !formData.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in your full name and email.",
        variant: "destructive",
      });
      return;
    }

    if (!user) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to save your details.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Insert the onboarding data into Supabase
      const { error } = await supabase
        .from('onboarding_data')
        .insert({
          user_id: user.id,
          full_name: formData.fullName,
          email: formData.email,
          phone_number: formData.phoneNumber || null,
        });

      if (error) {
        console.error('Error saving onboarding data:', error);
        toast({
          title: "Error Saving Data",
          description: "There was an error saving your information. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Move to next step on successful save
      setCurrentStep(3);
      toast({
        title: "Details Saved Successfully!",
        description: "Your information has been saved. Moving to role selection...",
      });

    } catch (error) {
      console.error('Unexpected error:', error);
      toast({
        title: "Unexpected Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestart = () => {
    setCurrentStep(1);
    setFormData({
      fullName: '',
      email: '',
      phoneNumber: ''
    });
  };

  const handlePrevious = () => {
    setCurrentStep(Math.max(1, currentStep - 1));
  };

  const handleNext = () => {
    setCurrentStep(Math.min(3, currentStep + 1));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 relative overflow-hidden">
      {/* Background curved lines */}
      <div className="absolute inset-0 overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 800" fill="none">
          <path 
            d="M-100,200 Q300,100 600,300 T1300,250" 
            stroke="rgb(59 130 246 / 0.1)" 
            strokeWidth="2" 
            fill="none"
          />
          <path 
            d="M-200,600 Q200,400 800,500 T1400,450" 
            stroke="rgb(59 130 246 / 0.08)" 
            strokeWidth="2" 
            fill="none"
          />
          <path 
            d="M-50,800 Q350,650 700,750 T1250,700" 
            stroke="rgb(59 130 246 / 0.06)" 
            strokeWidth="2" 
            fill="none"
          />
        </svg>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        <OnboardingLogo />
        
        <ProgressIndicator currentStep={currentStep} />

        <OnboardingForm
          formData={formData}
          onInputChange={handleInputChange}
          onConfirmDetails={handleConfirmDetails}
          isSubmitting={isSubmitting}
        />

        <OnboardingNavigation
          currentStep={currentStep}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onRestart={handleRestart}
        />
      </div>
    </div>
  );
};

export default Onboarding;
