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
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface SignInModalProps {
  onClose: () => void;
  onSwitchToSignUp: () => void;
  onSwitchToForgotPassword: () => void;
  onSwitchToRoleSelection: () => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({ onClose, onSwitchToSignUp, onSwitchToForgotPassword, onSwitchToRoleSelection }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const { signIn, signInWithGoogle, signInWithLinkedIn } = useAuth();
  const { toast } = useToast();

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: "Missing Information",
        description: "Please enter both email and password.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      console.log('Signing in with:', { email, password: password ? '[PROVIDED]' : '[MISSING]' });
      const result = await signIn(email, password);

      if (result.error) {
        console.error('Sign-in error:', result.error);
        toast({
          title: "Sign-in Issue",
          description: result.error.message || "Failed to sign in. Please check your credentials.",
          variant: "destructive",
          duration: 8000, // Longer duration for detailed messages
        });
      } else {
        toast({
          title: "Welcome back! 🎉",
          description: "You have been signed in successfully.",
        });
        onClose();
      }
    } catch (error) {
      console.error('Unexpected sign-in error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred during sign-in.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    console.log('Starting Google authentication...');
    const { error } = await signInWithGoogle();
    if (error) {
      console.error('Google sign-in error:', error);
      toast({
        title: "Google Sign-in Error",
        description: error.message || "Failed to sign in with Google.",
        variant: "destructive",
      });
    }
  };

  const handleLinkedInAuth = async () => {
    console.log('Starting LinkedIn authentication...');
    const { error } = await signInWithLinkedIn();
    if (error) {
      console.error('LinkedIn sign-in error:', error);
      toast({
        title: "LinkedIn Sign-in Error",
        description: error.message || "Failed to sign in with LinkedIn.",
        variant: "destructive",
      });
    }
  };

  return (
    <DialogContent className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden">
      <div className="p-8">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
            Sign in
          </DialogTitle>
        </DialogHeader>

        {/* Social Auth Buttons */}
        <div className="space-y-4 mb-6">
          <Button
            onClick={handleGoogleAuth}
            variant="outline"
            className="w-full flex items-center justify-center gap-4 p-6 border border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium text-gray-700 shadow-sm hover:shadow-md"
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
            className="w-full flex items-center justify-center gap-4 p-6 border border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium text-gray-700 shadow-sm hover:shadow-md"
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
              or
            </span>
          </div>
        </div>

        {/* Role Selection Cards */}
        <div className="space-y-4 mb-6">
          <h3 className="text-center text-sm font-medium text-gray-600 mb-4">Choose your role to get started</h3>
          
          <button
            onClick={() => onSwitchToRoleSelection()}
            className="w-full p-4 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white transition-all duration-300 transform hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-200"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"/>
                </svg>
              </div>
              <div className="text-left flex-1">
                <h3 className="font-bold text-base">Founder</h3>
                <p className="text-white text-opacity-90 text-sm">Build and lead your venture</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => onSwitchToRoleSelection()}
            className="w-full p-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white transition-all duration-300 transform hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-emerald-200"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M16 4C16 2.9 15.1 2 14 2H10C8.9 2 8 2.9 8 4H16ZM19 7V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V7L4 6V4H8.5L9.5 3H14.5L15.5 4H20V6L19 7ZM6 19H18V7H6V19Z"/>
                </svg>
              </div>
              <div className="text-left flex-1">
                <h3 className="font-bold text-base">Co-Founder</h3>
                <p className="text-white text-opacity-90 text-sm">Collaborate and co-create</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => onSwitchToRoleSelection()}
            className="w-full p-4 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white transition-all duration-300 transform hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-purple-200"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11,8C11,9.66 9.66,11 8,11C6.34,11 5,9.66 5,8C5,6.34 6.34,5 8,5C9.66,5 11,6.34 11,8ZM21,10V8L19,7L17,8V10L15,11L17,12V14L19,15L21,14V12L23,11L21,10ZM1,18V20H15V18C15,15 9,13.9 8,13.9C7,13.9 1,15 1,18Z"/>
                </svg>
              </div>
              <div className="text-left flex-1">
                <h3 className="font-bold text-base">Investor</h3>
                <p className="text-white text-opacity-90 text-sm">Fund and support ventures</p>
              </div>
            </div>
          </button>
        </div>

        {/* Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-gray-500 font-medium">or sign in with email</span>
          </div>
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleEmailSignIn} className="space-y-5">
          <div>
            <Label htmlFor="email"></Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full p-6 border border-gray-300 rounded-5px focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
              required
            />
          </div>

          <div>
            <Label htmlFor="password"></Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full p-6 border border-gray-300 rounded-5px focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 h-14 text-white py-4 rounded-5px font-semibold text-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2" />
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </Button>
        </form>

        {/* Forgot Password Link */}
           <div className="flex items-center justify-between mt-6">
        <div className="flex items-center space-x-2">
           <Checkbox
             id="rememberMe"
             name="rememberMe"
             checked={rememberMe}
             onCheckedChange={(checked) => setRememberMe(checked as boolean)}
          />
          <Label htmlFor="rememberMe" className="text-sm text-gray-600">
            Remember me
          </Label>
        </div>
        <button 
          onClick={onSwitchToForgotPassword}
          className="text-sm text-[#000] hover:text-blue-700 font-medium px-4 py-2 rounded"
        >
          Forgot password?
        </button>
      </div>

        {/* Switch to Sign Up */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            New to FMCF ?{' '}
            <button
              type="button"
              onClick={onSwitchToSignUp}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Create an account
            </button>
          </p>
        </div>
      </div>
    </DialogContent>
  );
};
