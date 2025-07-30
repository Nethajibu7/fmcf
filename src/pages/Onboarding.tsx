
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import OnboardingLogo from '@/components/onboarding/OnboardingLogo';
import ProgressIndicator from '@/components/onboarding/ProgressIndicator';
import OnboardingForm from '@/components/onboarding/OnboardingForm';
import OnboardingNavigation from '@/components/onboarding/OnboardingNavigation';

const Onboarding: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(2);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    countryCode: '+1'
  });
  const [checkingCompletion, setCheckingCompletion] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Pre-fill form with user data
  useEffect(() => {
    if (!user) return;

    setFormData({
      fullName: user.user_metadata?.full_name || user.user_metadata?.name || '',
      email: user.email || '',
      phoneNumber: '',
      countryCode: '+1'
    });
    setCheckingCompletion(false);
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidPhoneNumber = (phone: string) => {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  const handleConfirmDetails = async () => {
    // Validate all fields
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      toast({
        title: "Invalid Full Name",
        description: "Please enter a full name with at least 2 characters.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.email || !isValidEmail(formData.email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.phoneNumber || !isValidPhoneNumber(formData.phoneNumber)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number with at least 10 digits.",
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

    setIsSubmitting(true);

    try {
      // Get the selected role from localStorage
      const selectedRole = localStorage.getItem('selectedRole') as 'founder' | 'cofounder' | 'investor';
      
      if (!selectedRole) {
        toast({
          title: "Role Selection Error",
          description: "Please restart the signup process to select your role.",
          variant: "destructive",
        });
        navigate('/');
        return;
      }

      // Save onboarding data to general table
      const { error: onboardingError } = await supabase
        .from('onboarding_data')
        .upsert({
          user_id: user.id,
          full_name: formData.fullName.trim(),
          email: formData.email,
          phone_number: formData.phoneNumber,
          country_code: formData.countryCode,
          role: selectedRole,
          updated_at: new Date().toISOString()
        });

      if (onboardingError) {
        console.error('Error saving onboarding data:', onboardingError);
        toast({
          title: "Onboarding Save Error",
          description: "There was an issue saving your information. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Update the role-specific table with onboarding details
      const roleData = {
        full_name: formData.fullName.trim(),
        phone_number: formData.phoneNumber,
        country_code: formData.countryCode,
        updated_at: new Date().toISOString()
      };

      let roleUpdateError = null;
      if (selectedRole === 'founder') {
        const { error } = await supabase
          .from('founders')
          .update(roleData)
          .eq('user_id', user.id);
        roleUpdateError = error;
      } else if (selectedRole === 'cofounder') {
        const { error } = await supabase
          .from('cofounders')
          .update(roleData)
          .eq('user_id', user.id);
        roleUpdateError = error;
      } else if (selectedRole === 'investor') {
        const { error } = await supabase
          .from('investors')
          .update(roleData)
          .eq('user_id', user.id);
        roleUpdateError = error;
      }

      if (roleUpdateError) {
        console.error('Error updating role profile:', roleUpdateError);
        toast({
          title: "Profile Update Error",
          description: "There was an issue updating your profile. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Navigate to appropriate questionnaire based on role
      if (selectedRole === 'cofounder') {
        navigate('/cofounder-questionnaire');
      } else if (selectedRole === 'investor') {
        navigate('/investor-questionnaire');
      } else {
        navigate('/questionnaire');
      }

      toast({
        title: "Details Confirmed! ✅",
        description: "Your information has been saved successfully.",
        variant: "default",
      });

    } catch (error) {
      console.error('Error in handleConfirmDetails:', error);
      toast({
        title: "Unexpected Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await signOut();
      if (error) {
        toast({
          title: "Logout Error",
          description: "There was an issue signing you out. Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "See you again soon! 👋",
        description: "You've been signed out peacefully. Your data is safely stored.",
        variant: "default",
      });
      
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        title: "Logout Error",
        description: "There was an issue signing you out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleRestart = () => {
    setCurrentStep(1);
    setFormData({
      fullName: '',
      email: '',
      phoneNumber: '',
      countryCode: '+1'
    });
  };

  const handlePrevious = () => {
    setCurrentStep(Math.max(1, currentStep - 1));
  };

  const handleNext = () => {
    setCurrentStep(Math.min(3, currentStep + 1));
  };

  // Show loading while checking completion status
  if (checkingCompletion) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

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

      {/* Logout Button - Top Right */}
      <div className="absolute top-6 right-6 z-20">
        <Button
          onClick={handleLogout}
          variant="outline"
          size="sm"
          className="bg-white/90 hover:bg-white border-gray-300 text-gray-700 hover:text-gray-900 shadow-sm"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign out
        </Button>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        <OnboardingLogo />
        
        <ProgressIndicator currentStep={currentStep} />

        <OnboardingForm
          formData={formData}
          onInputChange={handleInputChange}
          onSelectChange={handleSelectChange}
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
