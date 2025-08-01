import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export const useOnboardingRedirect = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    // Mark that user has visited dashboard at least once
    // This prevents redirection to onboarding after initial visit
    const hasVisitedDashboard = localStorage.getItem(`dashboard_visited_${user.id}`);
    
    if (!hasVisitedDashboard) {
      localStorage.setItem(`dashboard_visited_${user.id}`, 'true');
    }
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