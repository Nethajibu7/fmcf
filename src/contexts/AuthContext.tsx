import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signInWithGoogle: () => Promise<{ error: any }>;
  signInWithLinkedIn: () => Promise<{ error: any }>;
  signOut: () => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const hasRedirected = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        // Only redirect on successful sign in events, not on every auth state change
        if (event === 'SIGNED_IN' && session?.user && !hasRedirected.current) {
          hasRedirected.current = true;
          setTimeout(async () => {
            await handleUserRedirect(session.user);
          }, 0);
        }
        
        // Reset redirect flag on sign out
        if (event === 'SIGNED_OUT') {
          hasRedirected.current = false;
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Initial session check:', session?.user?.email || 'No session');
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const signUp = async (email: string, password: string) => {
    try {
      console.log('Starting signup process for email:', email);

      // Create the auth user
      const redirectUrl = `${window.location.origin}/onboarding`;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl
        }
      });

      if (error) {
        console.error('Auth signup error:', error);
        return { error };
      }

      if (data.user) {
        if (!data.session && data.user.email_confirmed_at === null) {
          return { 
            error: { 
              message: '🎉 Account created! Please check your email and click the confirmation link to complete your registration.',
              needsConfirmation: true 
            } 
          };
        } else if (data.session) {
          hasRedirected.current = true;
          setTimeout(() => {
            navigate('/onboarding');
          }, 100);
          return { error: null };
        }
      }

      return { error };
    } catch (error) {
      console.error('Unexpected signup error:', error);
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log('Attempting sign in for:', email);
      
      // Proceed with authentication
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        
        if (error.message === 'Invalid login credentials') {
          return { 
            error: { 
              message: '🔐 Unable to sign in. Please check your email and password, or make sure your email has been confirmed.' 
            } 
          };
        } else if (error.message?.includes('Email not confirmed')) {
          return {
            error: {
              message: '📧 Please check your email and click the confirmation link before signing in.'
            }
          };
        }
        return { error };
      }
      
      return { error: null };
    } catch (error) {
      console.error('Unexpected sign in error:', error);
      return { error };
    }
  };

  const signInWithGoogle = async () => {
    console.log('Initiating Google OAuth...');
    console.log('Current origin:', window.location.origin);
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/onboarding`
      }
    });
    
    if (error) {
      console.error('Google OAuth error:', error);
    }
    
    return { error };
  };

  const signInWithLinkedIn = async () => {
    console.log('Initiating LinkedIn OAuth...');
    console.log('Current origin:', window.location.origin);
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'linkedin_oidc',
      options: {
        redirectTo: `${window.location.origin}/onboarding`
      }
    });
    
    if (error) {
      console.error('LinkedIn OAuth error:', error);
    }
    
    return { error };
  };

  const signOut = async () => {
    try {
      console.log('Attempting to sign out...');
      
      // Check if there's a current session first
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      
      if (!currentSession) {
        console.log('No active session to sign out from');
        // Clear local state anyway
        setSession(null);
        setUser(null);
        return { error: null };
      }
      
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Sign out error:', error);
        
        // If the error is about session not found, treat as success
        if (error.message?.includes('session') || error.message?.includes('Session')) {
          console.log('Session already expired, clearing local state');
          setSession(null);
          setUser(null);
          return { error: null };
        }
      } else {
        console.log('Successfully signed out');
      }
      
      return { error };
    } catch (unexpectedError) {
      console.error('Unexpected error during sign out:', unexpectedError);
      // Clear local state anyway
      setSession(null);
      setUser(null);
      return { error: null };
    }
  };

  const handleUserRedirect = async (user: any) => {
    try {
      // Get current path to avoid unnecessary redirects
      const currentPath = window.location.pathname;
      console.log('handleUserRedirect called for path:', currentPath);
      
      // Check if user has already completed onboarding by reaching dashboard
      const hasCompletedOnboarding = localStorage.getItem('onboarding_completed') === 'true';
      const hasVisitedDashboard = localStorage.getItem(`dashboard_visited_${user.id}`) === 'true';
      
      if (hasCompletedOnboarding || hasVisitedDashboard) {
        console.log('User has completed onboarding, skipping redirect checks');
        return;
      }
      
      // Skip redirect if user is on specific flows
      const skipRedirectPaths = ['/onboarding', '/role-selection', '/questionnaire', '/cofounder-questionnaire', '/investor-questionnaire'];
      if (skipRedirectPaths.some(path => currentPath.includes(path))) {
        console.log('User on onboarding flow, skipping redirect');
        return;
      }
      
      // If user is already on any dashboard or protected pages, don't redirect them away
      const protectedPaths = [
        '/founder/dashboard', 
        '/cofounder/dashboard',
        '/cofounder/ventures',
        '/cofounder/connection',
        '/investor/dashboard',
        '/dashboard/ventures',
        '/ventures-dashboard',
        '/connections',
        '/subscription',
        '/profile',
        '/messages'
      ];
      if (protectedPaths.some(path => currentPath.includes(path))) {
        console.log('User already on protected page, marking onboarding as complete');
        localStorage.setItem('onboarding_completed', 'true');
        localStorage.setItem(`dashboard_visited_${user.id}`, 'true');
        return;
      }

      // Also skip if navigating between dashboard areas
      const isDashboardNavigation = protectedPaths.some(path => window.location.pathname.includes(path));
      if (isDashboardNavigation) {
        console.log('Dashboard navigation detected, skipping onboarding checks');
        return;
      }
      
      // Step 1: Check if user has completed onboarding
      const { data: onboardingData } = await supabase
        .from('onboarding_data')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!onboardingData || !onboardingData.full_name || !onboardingData.email) {
        console.log('Onboarding not complete, redirecting to onboarding');
        navigate('/onboarding');
        return;
      }
      
      // Step 2: Check if user has a role
      if (!onboardingData.role) {
        console.log('No role selected, redirecting to role selection');
        navigate('/role-selection', { 
          state: { 
            onboardingData: {
              fullName: onboardingData.full_name,
              email: onboardingData.email,
              phoneNumber: onboardingData.phone_number,
              countryCode: onboardingData.country_code
            }
          } 
        });
        return;
      }

      // Step 3: Check if user has completed questionnaire for their role
      const currentRole = onboardingData.role;
      
      // Save current role if not set
      localStorage.setItem('currentRole', currentRole);

      // Check if questionnaire is completed for current role
      const { data: questionnaireData } = await supabase
        .from('questionnaire_responses')
        .select('completed_at')
        .eq('user_id', user.id)
        .eq('questionnaire_type', currentRole)
        .single();

      if (!questionnaireData?.completed_at) {
        console.log(`Questionnaire not completed for ${currentRole}, redirecting to questionnaire`);
        // Redirect to appropriate questionnaire
        if (currentRole === 'cofounder') {
          navigate('/cofounder-questionnaire');
        } else if (currentRole === 'investor') {
          navigate('/investor-questionnaire');
        } else {
          navigate('/questionnaire');
        }
        return;
      }

      // Step 4: All requirements met, redirect to appropriate dashboard
      const expectedDashboard = currentRole === 'founder' ? '/founder/dashboard' :
                               currentRole === 'cofounder' ? '/cofounder/dashboard' :
                               currentRole === 'investor' ? '/investor/dashboard' : '/dashboard';
      
      console.log(`Redirecting to ${expectedDashboard}`);
      navigate(expectedDashboard);
      
    } catch (error) {
      console.error('Error checking user progress:', error);
      // On error, redirect to onboarding to start fresh
      const currentPath = window.location.pathname;
      const skipRedirectPaths = [
        '/onboarding', 
        '/role-selection', 
        '/questionnaire', 
        '/cofounder-questionnaire', 
        '/investor-questionnaire',
        '/dashboard',
        '/founder/',
        '/cofounder/',
        '/investor/'
      ];
      if (!skipRedirectPaths.some(path => currentPath.includes(path))) {
        navigate('/onboarding');
      }
    }
  };

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithLinkedIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
