
import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface SignInModalProps {
  onClose: () => void;
  onSwitchToSignUp: () => void;
  onSignInSuccess?: () => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({ 
  onClose, 
  onSwitchToSignUp, 
  onSignInSuccess 
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { signIn, signInWithGoogle, signInWithLinkedIn } = useAuth();
  const { toast } = useToast();

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter both email and password.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    console.log('Sign-in attempt started for:', email.trim());

    try {
      const result = await signIn(email.trim().toLowerCase(), password);
      console.log('Sign-in result:', result);

      if (result.error) {
        console.error('Sign-in error details:', result.error);
        
        let errorMessage = result.error.message || 'Sign-in failed';
        
        // Handle specific error cases with user-friendly messages
        if (result.error.message?.includes('Invalid login credentials')) {
          errorMessage = "The email or password you entered is incorrect. Please double-check your credentials and try again.";
        } else if (result.error.message?.includes('too_many_requests')) {
          errorMessage = "Too many login attempts. Please wait a few minutes and try again.";
        } else if (result.error.message?.includes('Email not confirmed')) {
          errorMessage = "Please check your email and confirm your account before signing in.";
        } else if (result.error.message?.includes('signup_disabled')) {
          errorMessage = "New signups are currently disabled. Please contact support.";
        }

        toast({
          title: "Sign-in Failed",
          description: errorMessage,
          variant: "destructive",
        });
        
        // Log additional debug info
        console.log('Email used:', email.trim().toLowerCase());
        console.log('Password provided:', password ? 'Yes' : 'No');
        console.log('Full error object:', result.error);
      } else {
        console.log('Sign-in successful!');
        toast({
          title: "Welcome back! 🎉",
          description: "You have been signed in successfully. Redirecting you now...",
        });
        
        // Call the success callback to handle modal closing and redirection
        if (onSignInSuccess) {
          onSignInSuccess();
        } else {
          onClose();
        }
      }
    } catch (error) {
      console.error('Unexpected sign-in error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      console.log('Starting Google auth...');
      const { error } = await signInWithGoogle();
      if (error) {
        console.error('Google auth error:', error);
        toast({
          title: "Google Sign-in Error",
          description: error.message || "Failed to sign in with Google. Please try again.",
          variant: "destructive",
        });
      } else {
        // Google auth will trigger the auth state change, which will handle redirection
        toast({
          title: "Success! 🎉",
          description: "Signing you in with Google...",
        });
      }
    } catch (error) {
      console.error('Google auth exception:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred with Google sign-in.",
        variant: "destructive",
      });
    }
  };

  const handleLinkedInAuth = async () => {
    try {
      console.log('Starting LinkedIn auth...');
      const { error } = await signInWithLinkedIn();
      if (error) {
        console.error('LinkedIn auth error:', error);
        toast({
          title: "LinkedIn Sign-in Error",
          description: error.message || "Failed to sign in with LinkedIn. Please try again.",
          variant: "destructive",
        });
      } else {
        // LinkedIn auth will trigger the auth state change, which will handle redirection
        toast({
          title: "Success! 🎉",
          description: "Signing you in with LinkedIn...",
        });
      }
    } catch (error) {
      console.error('LinkedIn auth exception:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred with LinkedIn sign-in.",
        variant: "destructive",
      });
    }
  };

  return (
    <DialogContent className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden">
      <div className="p-8">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
            Welcome Back
          </DialogTitle>
          <p className="text-gray-600">Sign in to your account</p>
        </DialogHeader>

        {/* Social Auth Buttons */}
        <div className="space-y-4 mb-6">
          <Button
            onClick={handleGoogleAuth}
            variant="outline"
            className="w-full flex items-center justify-center gap-4 p-4 border border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium text-gray-700 shadow-sm hover:shadow-md"
            disabled={loading}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </Button>

          <Button
            onClick={handleLinkedInAuth}
            variant="outline"
            className="w-full flex items-center justify-center gap-4 p-4 border border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium text-gray-700 shadow-sm hover:shadow-md"
            disabled={loading}
          >
            <svg className="w-5 h-5 text-[#0A66C2]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            Connect with LinkedIn
          </Button>
        </div>

        {/* Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-gray-500 font-medium">
              or sign in with email
            </span>
          </div>
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleEmailSignIn} className="space-y-5">
          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
              required
              disabled={loading}
              autoComplete="email"
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
              required
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold text-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        {/* Debug Info - Helpful for troubleshooting */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm">
          <p className="text-blue-800 font-medium">Having trouble signing in?</p>
          <ul className="text-blue-700 mt-1 space-y-1">
            <li>• Make sure your email and password are correct</li>
            <li>• Check if you need to confirm your email first</li>
            <li>• Try resetting your password if needed</li>
          </ul>
        </div>

        {/* Switch to Sign Up */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToSignUp}
              className="text-blue-600 hover:text-blue-700 font-semibold"
              disabled={loading}
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </DialogContent>
  );
};
