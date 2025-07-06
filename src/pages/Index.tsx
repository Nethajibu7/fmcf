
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
import { useSignupModal } from '@/hooks/useSignupModal';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

const Index: React.FC = () => {
  const { isOpen, openModal, closeModal } = useSignupModal();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [checkingOnboarding, setCheckingOnboarding] = useState(false);

  // Check if user has completed onboarding and redirect appropriately
  useEffect(() => {
    const checkUserOnboardingStatus = async () => {
      if (user && !loading) {
        setCheckingOnboarding(true);
        
        try {
          // Check if user has onboarding data (completed onboarding)
          const { data: onboardingData, error } = await supabase
            .from('onboarding_data')
            .select('*')
            .eq('user_id', user.id)
            .single();

          if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
            console.error('Error checking onboarding status:', error);
            setCheckingOnboarding(false);
            return;
          }

          if (onboardingData) {
            // User has completed onboarding, redirect to dashboard
            navigate('/dashboard');
          } else {
            // User hasn't completed onboarding, redirect to onboarding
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
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const handleSignIn = () => {
    navigate('/auth');
  };

  return (
    <div className="bg-white overflow-hidden">
      <div className="bg-white w-full pb-[0px] max-md:max-w-full max-md:pb-[100px]">
        <div className="flex flex-col relative min-h-[0px] mb-[-21px] w-full items-center justify-center px-20 py-[51px] max-md:max-w-full max-md:mb-2.5 max-md:px-5">
          <img
            src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/c1db37adce00c7af13a1695e19f9c83404b4a4bd?placeholderIfAbsent=true"
            className="absolute h-full w-full object-cover inset-0"
            alt="Hero background"
          />
          <Header onSignupClick={openModal} />
          <main>
            <div className="flex items-start ml-7 mr-7 mt-[90px] max-md:mr-0 max-md:mt-10">
            <img
                src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/3ae6b1bac4801e55743fc3e0a9f71619c11a9a27?placeholderIfAbsent=true"
                className="aspect-[0.67] object-contain w-[230px] shrink-0 max-w-full mt-[186px] rounded-[32px] max-md:mt-10 z-[1] relative"
                alt="Profile preview"
              />
              <div className="z-10 flex mr-[-104px] flex-col items-stretch max-md:max-w-full">
                <h1 className="w-full text-[90px] text-white font-semibold text-center tracking-[-3px] leading-[100px] max-md:max-w-full max-md:text-[40px] max-md:leading-[46px]">
                  The future of your <br/> business starts here
                </h1>
                <div className="self-center flex flex-col items-center mt-[90px] max-md:mt-10">
                  <button 
                    onClick={handleSignIn}
                    className="self-stretch rounded bg-[#1C1C1C] gap-2.5 text-lg text-[#F7F5F6] font-medium tracking-[-0.5px] leading-none px-8 py-4 max-md:px-5 hover:bg-opacity-90 transition-all"
                  >
                    Sign In
                  </button>
                  <div className="flex gap-2 text-2xl text-white text-center tracking-[-1px] leading-[5] mt-12 max-md:mt-10">
                    <span className="font-normal">New to FMCF?</span>
                    <button 
                      onClick={openModal}
                      className="font-semibold underline hover:opacity-80 transition-opacity"
                    >
                      Join now
                    </button>
                  </div>
                </div>
              </div>
              <img
                src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/fcf8f34bf618bf00fc45337d6d034758c8505859?placeholderIfAbsent=true"
                className="aspect-[0.67] object-contain w-[177px] shrink-0 max-w-full my-auto rounded-[32px] z-[1]"
                alt="Profile preview"
              />
            </div>
          </main>
        </div>
      </div>
      
      <DescriptionSection />
      <div className="bg-white flex w-full flex-col items-center justify-center p-32 max-md:max-w-full max-md:px-5 max-md:py-[100px]">
        <FeaturesSection />
      </div>
      <HowItWorksSection />
      <WhyChooseSection />
      <CTASection />
      <Footer />
      
      {/* Hidden signup modal that can be triggered from header and "Join now" link */}
      {!user && (
        <SignupSection 
          isModalOpen={isOpen} 
          onModalOpenChange={closeModal} 
          showTriggerButton={false} 
        />
      )}
    </div>
  );
};

export default Index;
