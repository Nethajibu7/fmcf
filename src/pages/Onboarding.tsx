
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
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
  
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleConfirmDetails = () => {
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
        description: "You must be logged in to continue.",
        variant: "destructive",
      });
      return;
    }

    // Pass the form data to role selection page via URL state
    navigate('/role-selection', { 
      state: { 
        onboardingData: formData 
      } 
    });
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
    <div className="min-h-screen relative overflow-hidden">
      {/* Full-page background image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('/lovable-uploads/d2712983-4df4-40bf-bab5-b8b957aff1fb.png')`,
        }}
      >
        {/* Overlay for better content readability */}
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm"></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        <OnboardingLogo />
        
        <ProgressIndicator currentStep={currentStep} />

        <OnboardingForm
          formData={formData}
          onInputChange={handleInputChange}
          onConfirmDetails={handleConfirmDetails}
          isSubmitting={false}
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
