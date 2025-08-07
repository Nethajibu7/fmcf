import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export const useOnboardingRedirect = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    // Check if user has completed onboarding
    const checkOnboardingStatus = async () => {
      try {
        const { data } = await supabase
          .from('onboarding_data')
          .select('full_name, email, phone_number, role')
          .eq('user_id', user.id)
          .single();
          
        // If user has basic profile data, mark dashboard as visited
        if (data && data.full_name && data.email) {
          localStorage.setItem(`dashboard_visited_${user.id}`, 'true');
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
      }
    };

    checkOnboardingStatus();
  }, [user]);

  const shouldRedirectToOnboarding = () => {
    if (!user) return false;
    
    // Check if user has visited dashboard before
    const hasVisitedDashboard = localStorage.getItem(`dashboard_visited_${user.id}`);
    
    // Only redirect to onboarding if they've never visited dashboard
    return !hasVisitedDashboard;
  };

  return { shouldRedirectToOnboarding };
};