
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
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Pre-fill form with user data and get selected role
  useEffect(() => {
    if (!user) return;

    // Get selected role from localStorage (set during signup)
    const storedRole = localStorage.getItem('selectedRole');
    if (storedRole) {
      setSelectedRole(storedRole);
    } else {
      // Redirect back to signup if no role is selected
      toast({
        title: "Role Selection Required",
        description: "Please complete the signup process with role selection.",
        variant: "destructive",
      });
      navigate('/');
      return;
    }

    setFormData({
      fullName: user.user_metadata?.full_name || user.user_metadata?.name || '',
      email: user.email || '',
      phoneNumber: '',
      countryCode: '+1'
    });
    setCheckingCompletion(false);
  }, [user, navigate, toast]);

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

    if (!selectedRole) {
      toast({
        title: "Role Selection Error",
        description: "Please complete signup with role selection first.",
        variant: "destructive",
      });
      navigate('/');
      return;
    }

    setIsSubmitting(true);

    try {
      // Save data to role-specific profile tables and main role tables
      if (selectedRole === 'founder') {
        // Save to founder_profiles table
        const { error: profileError } = await supabase
          .from('founder_profiles')
          .upsert({
            user_id: user.id,
            full_name: formData.fullName.trim(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (profileError) {
          console.error('Error saving founder profile:', profileError);
          toast({
            title: "Profile Save Error",
            description: "There was an issue saving your founder profile. Please try again.",
            variant: "destructive",
          });
          return;
        }

        // Save to founders table
        const { error: founderError } = await supabase
          .from('founders')
          .upsert({
            user_id: user.id,
            full_name: formData.fullName.trim(),
            email: formData.email,
            phone_number: formData.phoneNumber,
            country_code: formData.countryCode,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (founderError) {
          console.error('Error saving founder data:', founderError);
          toast({
            title: "Founder Save Error",
            description: "There was an issue saving your founder data. Please try again.",
            variant: "destructive",
          });
          return;
        }
      } else if (selectedRole === 'cofounder') {
        // Save to cofounder_profiles table
        const { error: profileError } = await supabase
          .from('cofounder_profiles')
          .upsert({
            user_id: user.id,
            full_name: formData.fullName.trim(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (profileError) {
          console.error('Error saving cofounder profile:', profileError);
          toast({
            title: "Profile Save Error",
            description: "There was an issue saving your cofounder profile. Please try again.",
            variant: "destructive",
          });
          return;
        }

        // Save to cofounders table
        const { error: cofounderError } = await supabase
          .from('cofounders')
          .upsert({
            user_id: user.id,
            full_name: formData.fullName.trim(),
            email: formData.email,
            phone_number: formData.phoneNumber,
            country_code: formData.countryCode,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (cofounderError) {
          console.error('Error saving cofounder data:', cofounderError);
          toast({
            title: "Cofounder Save Error",
            description: "There was an issue saving your cofounder data. Please try again.",
            variant: "destructive",
          });
          return;
        }
      } else if (selectedRole === 'investor') {
        // Save to investor_profiles table
        const { error: profileError } = await supabase
          .from('investor_profiles')
          .upsert({
            user_id: user.id,
            full_name: formData.fullName.trim(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (profileError) {
          console.error('Error saving investor profile:', profileError);
          toast({
            title: "Profile Save Error",
            description: "There was an issue saving your investor profile. Please try again.",
            variant: "destructive",
          });
          return;
        }

        // Save to investors table
        const { error: investorError } = await supabase
          .from('investors')
          .upsert({
            user_id: user.id,
            full_name: formData.fullName.trim(),
            email: formData.email,
            phone_number: formData.phoneNumber,
            country_code: formData.countryCode,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (investorError) {
          console.error('Error saving investor data:', investorError);
          toast({
            title: "Investor Save Error",
            description: "There was an issue saving your investor data. Please try again.",
            variant: "destructive",
          });
          return;
        }
      }

      // Clear the selected role from localStorage
      localStorage.removeItem('selectedRole');

      // Redirect directly to questionnaire
      navigate('/questionnaire');

      toast({
        title: "Profile Created! ✅",
        description: "Your profile has been saved successfully.",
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
