import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, role: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string, role?: string) => Promise<{ error: any }>;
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

  const signUp = async (email: string, password: string, role: string) => {
    // First check if user already exists in the role-specific table
    const { data: existingRoles } = await supabase
      .rpc('get_roles_for_email', { email_address: email });

    if (existingRoles && existingRoles.length > 0) {
      const existingRole = existingRoles.find((r: any) => r.role === role);
      if (existingRole) {
        return {
          error: {
            message: `A ${role} account with this email already exists. Please try signing in instead.`
          }
        };
      }
    }

    const redirectUrl = `${window.location.origin}/onboarding`;
    console.log('SignUp redirect URL:', redirectUrl);
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          role: role
        }
      }
    });

    console.log('SignUp response:', { data, error });

    // Enhanced handling for different signup scenarios
    if (!error && data.user) {
      // Create user in role-specific table
      try {
        const userData = {
          user_id: data.user.id,
          email: email,
          full_name: '', // Will be filled in onboarding
        };

        if (role === 'founder') {
          await supabase.from('founders').insert(userData);
        } else if (role === 'cofounder') {
          await supabase.from('cofounders').insert(userData);
        } else if (role === 'investor') {
          await supabase.from('investors').insert(userData);
        }
      } catch (roleError) {
        console.error('Error creating role-specific user:', roleError);
      }

      if (!data.session && data.user.email_confirmed_at === null) {
        // User created but needs email confirmation
        console.log('User created - email confirmation required');
        return { 
          error: { 
            message: '🎉 Account created! Please check your email and click the confirmation link to complete your registration.',
            needsConfirmation: true 
          } 
        };
      } else if (data.session) {
        // User created and automatically signed in (email confirmation disabled)
        console.log('User created and automatically signed in');
        return { error: null };
      }
    }

    // Handle specific error cases
    if (error) {
      console.error('SignUp error:', error);
      if (error.message?.includes('already registered')) {
        return {
          error: {
            message: 'This email is already registered. Please try signing in instead, or use a different email address.'
          }
        };
      }
    }

    return { error };
  };

  const signIn = async (email: string, password: string, role?: string) => {
    console.log('Attempting sign in for:', email, 'with role:', role);
    
    // If role is specified, check if user exists in that role table
    if (role) {
      const { data: roleData } = await supabase
        .rpc('get_roles_for_email', { email_address: email });

      const hasRole = roleData?.some((r: any) => r.role === role);
      if (!hasRole) {
        return {
          error: {
            message: `No ${role} account found with this email. Please check your role selection or create a new account.`
          }
        };
      }
    }
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    console.log('SignIn response:', { data, error });

    if (error) {
      console.error('Sign in error:', error);
      
      // Enhanced error handling with more specific messages
      if (error.message === 'Invalid login credentials') {
        return { 
          error: { 
            message: '🔐 Unable to sign in. This could be because:\n\n• Your email hasn\'t been confirmed yet (check your inbox!)\n• The email or password is incorrect\n• The account doesn\'t exist\n\nTry checking your email for a confirmation link, or contact support if you need help.' 
          } 
        };
      } else if (error.message?.includes('Email not confirmed')) {
        return {
          error: {
            message: '📧 Please check your email and click the confirmation link before signing in.'
          }
        };
      }
    }

    return { error };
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
      
      // If user is already on any dashboard, don't redirect them away
      const dashboardPaths = ['/founder/dashboard', '/cofounder/dashboard', '/investor/dashboard'];
      if (dashboardPaths.some(path => currentPath.includes(path))) {
        console.log('User already on dashboard, skipping redirect');
        return;
      }
      
      // Check what roles the user has from role-specific tables
      const { data: userRoles } = await supabase
        .rpc('get_user_roles_from_tables', { user_uuid: user.id });

      const roles = userRoles?.map((r: { role: string }) => r.role) || [];
      
      // If user has no roles, redirect to role selection
      if (roles.length === 0) {
        if (currentPath !== '/role-selection') {
          navigate('/role-selection');
        }
        return;
      }

      // If user has roles, check current role and redirect to appropriate dashboard
      const savedRole = localStorage.getItem('currentRole');
      const currentRole = savedRole && roles.includes(savedRole) ? savedRole : roles[0];
      
      // Save current role if not set
      if (!savedRole || !roles.includes(savedRole)) {
        localStorage.setItem('currentRole', currentRole);
      }

      // Redirect to appropriate dashboard based on current role
      const expectedDashboard = currentRole === 'founder' ? '/founder/dashboard' :
                               currentRole === 'cofounder' ? '/cofounder/dashboard' :
                               currentRole === 'investor' ? '/investor/dashboard' : '/dashboard';
      
      // Only redirect if user is not already on their dashboard
      if (!currentPath.includes('/dashboard')) {
        navigate(expectedDashboard);
      }
    } catch (error) {
      console.error('Error checking user roles:', error);
      // On error, redirect to role selection if not already in a valid location
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/dashboard') && currentPath !== '/role-selection') {
        navigate('/role-selection');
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
