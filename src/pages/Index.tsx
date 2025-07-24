import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { DescriptionSection } from '@/components/DescriptionSection';
import { FeaturesSection } from '@/components/FeaturesSection';
import { HowItWorksSection } from '@/components/HowItWorksSection';
import { WhyChooseSection } from '@/components/WhyChooseSection';
import { SignupSection } from '@/components/SignupSection';
import { CTASection } from '@/components/CTASection';
import { Footer } from '@/components/Footer';
import { SignInModal } from '@/components/auth/SignInModal';
import { SignupModal } from '@/components/signup/SignupModal';
import { ForgotPasswordModal } from '@/components/auth/ForgotPasswordModal';
import { RoleSelectionModal } from '@/components/auth/RoleSelectionModal';
import { Dialog } from '@/components/ui/dialog';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

const Index: React.FC = () => {
  const { isSignInOpen, isSignUpOpen, openSignIn, openSignUp, closeModals, switchToSignUp, switchToSignIn } = useAuthModal();
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [isRoleSelectionOpen, setIsRoleSelectionOpen] = useState(false);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [checkingOnboarding, setCheckingOnboarding] = useState(false);

  useEffect(() => {
    const checkUserOnboardingStatus = async () => {
      if (user && !loading) {
        setCheckingOnboarding(true);
        try {
          const { data: onboardingData, error } = await supabase
            .from('onboarding_data')
            .select('*')
            .eq('user_id', user.id)
            .single();
          if (error && error.code !== 'PGRST116') {
            console.error('Error checking onboarding status:', error);
            return;
          }
          if (onboardingData?.role) {
            const role = onboardingData.role;
            if (role === 'founder') navigate('/founder/dashboard');
            else if (role === 'cofounder') navigate('/cofounder/dashboard');
            else if (role === 'investor') navigate('/investor/dashboard');
            else navigate('/dashboard');
          } else {
            navigate('/onboarding');
          }
        } catch (error) {
          console.error('Error:', error);
        } finally {
          setCheckingOnboarding(false);
        }
      } else if (!loading && !user) {
        setCheckingOnboarding(false);
      }
    };
    checkUserOnboardingStatus();
  }, [user, loading, navigate]);

  if (loading || (user && checkingOnboarding)) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-white">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 border-b-2 border-blue-600 rounded-full mx-auto mb-4" />
          <p className="text-gray-600 text-base">Loading...</p>
        </div>
      </div>
    );
  }

  const handleSignIn = () => openSignIn();
  const handleJoinNow = () => openSignUp();
  const handleSwitchToForgotPassword = () => {
    setIsForgotPasswordOpen(true);
    closeModals();
  };
  const handleBackToSignIn = () => {
    setIsForgotPasswordOpen(false);
    openSignIn();
  };
  const handleSwitchToRoleSelection = () => {
    setIsRoleSelectionOpen(true);
    closeModals();
  };
  const handleRoleSelect = (role: string) => {
    setIsRoleSelectionOpen(false);
    localStorage.setItem('selectedRole', role);
    navigate('/onboarding');
  };
  const handleBackToAuth = () => {
    setIsRoleSelectionOpen(false);
    openSignIn();
  };

  return (
    <div className="bg-white overflow-hidden">
      <div className="bg-white w-full pb-0">
        <div className="relative flex flex-col items-center justify-center px-4 py-8 sm:px-8 md:px-12 lg:px-20 sm:py-12 md:py-16 lg:py-[51px]">
          <img
            src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/c1db37adce00c7af13a1695e19f9c83404b4a4bd"
            className="absolute inset-0 w-full h-full object-cover"
            alt="Hero background"
          />
          <Header onSignupClick={openSignUp} />
          <main className="w-full max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row items-center justify-center gap-6 mt-12">
              <img
                src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/3ae6b1bac4801e55743fc3e0a9f71619c11a9a27"
                className="hidden md:block w-32 sm:w-40 md:w-48 lg:w-[230px] rounded-2xl lg:rounded-[32px]"
                alt="Profile Left"
              />
              <div className="text-center z-10 flex-1 px-2">
                <h1 className="text-white text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-tight">
                  The future of your <br className="hidden sm:block" /> business starts here
                </h1>
                <div className="mt-10 w-full max-w-md mx-auto">
                  <button onClick={handleSignIn} className="w-full rounded bg-[#1C1C1C] text-white px-8 py-4 text-lg hover:bg-opacity-90 transition">
                    Sign in
                  </button>
                  <p className="text-white mt-8 text-xl">New to FMCF?</p>
                </div>
              </div>
              <img
                src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/fcf8f34bf618bf00fc45337d6d034758c8505859"
                className="hidden md:block w-24 sm:w-32 md:w-36 lg:w-[177px] rounded-2xl lg:rounded-[32px]"
                alt="Profile Right"
              />
            </div>
          </main>
        </div>
      </div>

      <DescriptionSection />
      <div className="bg-white p-4 sm:p-8 md:p-16 lg:p-24">
        <FeaturesSection />
      </div>
      <HowItWorksSection />
      <WhyChooseSection />
      <CTASection onSignupClick={openSignUp} />
      <Footer />

      {!user && (
        <>
          <Dialog open={isSignInOpen} onOpenChange={closeModals}>
            <div className="max-h-[90vh] overflow-y-auto p-4">
              <SignInModal
                onClose={closeModals}
                onSwitchToSignUp={switchToSignUp}
                onSwitchToForgotPassword={handleSwitchToForgotPassword}
                onSwitchToRoleSelection={handleSwitchToRoleSelection}
              />
            </div>
          </Dialog>

          <Dialog open={isSignUpOpen} onOpenChange={closeModals}>
            <div className="max-h-[90vh] overflow-y-auto p-4">
              <SignupModal onClose={closeModals} onSwitchToSignIn={switchToSignIn} />
            </div>
          </Dialog>

          <Dialog open={isForgotPasswordOpen} onOpenChange={setIsForgotPasswordOpen}>
            <div className="max-h-[90vh] overflow-y-auto p-4">
              <ForgotPasswordModal
                onClose={() => setIsForgotPasswordOpen(false)}
                onBackToSignIn={handleBackToSignIn}
              />
            </div>
          </Dialog>

          <Dialog open={isRoleSelectionOpen} onOpenChange={setIsRoleSelectionOpen}>
            <div className="max-h-[90vh] overflow-y-auto p-4">
              <RoleSelectionModal onRoleSelect={handleRoleSelect} onBackToAuth={handleBackToAuth} />
            </div>
          </Dialog>
        </>
      )}
    </div>
  );
};

export default Index;
