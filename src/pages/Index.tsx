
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
import { Dialog } from '@/components/ui/dialog';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

const Index: React.FC = () => {
  const { 
    isSignInOpen, 
    isSignUpOpen, 
    openSignIn, 
    openSignUp, 
    closeModals, 
    switchToSignUp, 
    switchToSignIn 
  } = useAuthModal();
  
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [checkingOnboarding, setCheckingOnboarding] = useState(false);

  // Check if user has completed onboarding and redirect appropriately
  useEffect(() => {
    const checkUserOnboardingStatus = async () => {
      if (user && !loading) {
        setCheckingOnboarding(true);
        
        try {
          console.log('User logged in successfully, checking onboarding status:', user.id);
          
          // Check if user has onboarding data (completed onboarding)
          const { data: onboardingData, error } = await supabase
            .from('onboarding_data')
            .select('*')
            .eq('user_id', user.id)
            .maybeSingle();

          if (error) {
            console.error('Error checking onboarding status:', error);
            setCheckingOnboarding(false);
            return;
          }

          if (onboardingData) {
            console.log('User has completed onboarding, redirecting to dashboard');
            navigate('/dashboard');
          } else {
            console.log('User has not completed onboarding, redirecting to onboarding');
            navigate('/onboarding');
          }
        } catch (error) {
          console.error('Error checking onboarding status:', error);
        } finally {
          setCheckingOnboarding(false);
        }
      }
    };

    checkUserOnboardingStatus();
  }, [user, loading, navigate]);

  // Show loading while checking auth state or onboarding status
  if (loading || checkingOnboarding) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm sm:text-base">
            {user ? 'Setting up your experience...' : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  const handleSignIn = () => {
    console.log('Opening sign-in modal');
    openSignIn();
  };

  const handleJoinNow = () => {
    console.log('Navigating to sign-in page');
    navigate('/sign-in');
  };

  const handleSignInSuccess = () => {
    console.log('Sign-in successful, closing modal');
    closeModals();
    // The useEffect above will handle the redirection
  };

  return (
    <div className="bg-white overflow-hidden">
      <div className="bg-white w-full pb-0 max-md:pb-16">
        <div className="flex flex-col relative min-h-0 mb-0 w-full items-center justify-center px-4 sm:px-8 md:px-12 lg:px-20 py-8 sm:py-12 md:py-16 lg:py-[51px]">
          <img
            src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/c1db37adce00c7af13a1695e19f9c83404b4a4bd?placeholderIfAbsent=true"
            className="absolute h-full w-full object-cover inset-0"
            alt="Hero background"
          />
          <Header onSignupClick={openSignUp} />
          <main className="w-full max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-8 mt-12 sm:mt-16 md:mt-20 lg:mt-[90px]">
              {/* Left Image - Hidden on mobile, shown on tablet+ */}
              <img
                src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/3ae6b1bac4801e55743fc3e0a9f71619c11a9a27?placeholderIfAbsent=true"
                className="hidden md:block aspect-[0.67] object-contain w-32 sm:w-40 md:w-48 lg:w-[230px] rounded-2xl lg:rounded-[32px] z-[1] relative order-1 lg:order-none lg:mt-32"
                alt="Profile preview"
              />
              
              {/* Center Content */}
              <div className="z-10 flex flex-col items-center text-center flex-1 px-2 sm:px-4 order-2 lg:order-none">
                <h1 className="w-full text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-[88px] text-white font-semibold text-center tracking-tight sm:tracking-[-1px] md:tracking-[-2px] lg:tracking-[-3px] leading-tight sm:leading-[1.1] md:leading-[1.05] lg:leading-[100px] max-w-4xl">
                  The future of your <br className="hidden sm:block"/> business starts here
                </h1>
                <div className="flex flex-col items-center mt-8 sm:mt-12 md:mt-16 lg:mt-[90px] w-full max-w-md">
                  <button 
                    onClick={handleSignIn}
                    className="w-full sm:w-auto min-w-[200px] rounded bg-[#1C1C1C] gap-2.5 text-base sm:text-lg text-[#F7F5F6] font-medium tracking-[-0.5px] leading-none px-6 sm:px-8 py-3 sm:py-4 hover:bg-opacity-90 transition-all"
                  >
                    Sign up for free
                  </button>
                  <div className="flex flex-col sm:flex-row gap-1 sm:gap-2 text-lg sm:text-xl md:text-2xl text-white text-center tracking-tight sm:tracking-[-1px] leading-relaxed mt-8 sm:mt-10 md:mt-12">
                    <span className="font-normal">New to FMCF?</span>
                    <button 
                      onClick={handleJoinNow}
                      className="font-semibold underline hover:opacity-80 transition-opacity"
                    >
                      Join now
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Right Image - Hidden on mobile, shown on tablet+ */}
              <img
                src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/fcf8f34bf618bf00fc45337d6d034758c8505859?placeholderIfAbsent=true"
                className="hidden md:block aspect-[0.67] object-contain w-24 sm:w-32 md:w-36 lg:w-[177px] rounded-2xl lg:rounded-[32px] z-[1] order-3 lg:order-none"
                alt="Profile preview"
              />
            </div>
          </main>
        </div>
      </div>
      
      <DescriptionSection />
      <div className="bg-white flex w-full flex-col items-center justify-center p-4 sm:p-8 md:p-16 lg:p-24 xl:p-32">
        <FeaturesSection />
      </div>
      <HowItWorksSection />
      <WhyChooseSection />
      <CTASection />
      <Footer />
      
      {/* Auth Modals */}
      {!user && (
        <>
          <Dialog open={isSignInOpen} onOpenChange={closeModals}>
            <SignInModal 
              onClose={closeModals} 
              onSwitchToSignUp={switchToSignUp}
              onSignInSuccess={handleSignInSuccess}
            />
          </Dialog>
          
          <Dialog open={isSignUpOpen} onOpenChange={closeModals}>
            <SignupModal onClose={closeModals} onSwitchToSignIn={switchToSignIn} />
          </Dialog>
        </>
      )}
    </div>
  );
};

export default Index;
