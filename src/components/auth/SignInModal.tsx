import React, { useState, useEffect } from 'react';
import { X,UserRound, UsersRound, DollarSign } from 'lucide-react';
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
import { useEmailRoles, UserRole } from '@/hooks/useEmailRoles';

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
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [emailChecked, setEmailChecked] = useState(false);

  const { signIn, signInWithGoogle, signInWithLinkedIn } = useAuth();
  const { toast } = useToast();
  const { availableRoles, loading: rolesLoading, checkRolesForEmail } = useEmailRoles();

  // Check roles when email changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (email && email.includes('@')) {
        checkRolesForEmail(email);
        setEmailChecked(true);
      } else {
        setEmailChecked(false);
        setSelectedRole(null);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [email, checkRolesForEmail]);
  
  const handleRoleNavigation = () => {
    if (selectedRole === 'founder') {
      window.location.href = '/founder/dashboard';
    } else if (selectedRole === 'cofounder') {
      window.location.href = '/cofounder/dashboard';
    } else if (selectedRole === 'investor') {
      window.location.href = '/investor/dashboard';
    }
  };

  const handleRoleSelection = async (role: UserRole) => {
    setSelectedRole(role);
    
    // If email and password are filled, automatically sign in and navigate
    if (email && password && !loading) {
      setLoading(true);
      
      try {
        const result = await signIn(email, password, role);
        
        if (result.error) {
          toast({
            title: "Sign-in Issue",
            description: result.error.message || "Failed to sign in. Please check your credentials.",
            variant: "destructive",
            duration: 8000,
          });
        } else {
          toast({
            title: "Welcome back! 🎉",
            description: "You have been signed in successfully.",
          });
          onClose();
          
          // Navigate to the selected role's dashboard
          if (role === 'founder') {
            window.location.href = '/founder/dashboard';
          } else if (role === 'cofounder') {
            window.location.href = '/cofounder/dashboard';
          } else if (role === 'investor') {
            window.location.href = '/investor/dashboard';
          }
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
    }
  };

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

    if (!selectedRole && emailChecked && availableRoles.length > 0) {
      toast({
        title: "Role Required",
        description: "Please select a role to sign in.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    try {
      console.log('Signing in with:', { email, password: password ? '[PROVIDED]' : '[MISSING]', role: selectedRole });
      const result = await signIn(email, password, selectedRole || undefined);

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
        if (selectedRole) {
          handleRoleNavigation();
        }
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
    <DialogContent className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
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

          {/* Role Selection - Only show if email has been checked */}
          {emailChecked && (
            <div className="mb-6">
              {rolesLoading ? (
                <div className="flex justify-center items-center py-4">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent"></div>
                  <span className="ml-2 text-sm text-gray-600">Checking available roles...</span>
                </div>
              ) : availableRoles.length > 0 ? (
                <>
                  <label className="block text-sm font-medium text-gray-600 mb-4 text-center">
                    Choose your role to sign in
                  </label>
                  <div className="flex justify-center gap-4 flex-wrap">
                    {availableRoles.includes('founder') && (
                      <div 
                        onClick={() => handleRoleSelection('founder')}
                        className={`w-28 p-3 rounded-lg bg-white border transition-all flex flex-col items-center cursor-pointer ${
                          selectedRole === 'founder' 
                            ? 'border-blue-400 shadow-md bg-blue-50' 
                            : 'border-gray-200 hover:border-blue-400 hover:shadow-md'
                        }`}
                      >
                        <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-md flex items-center justify-center mb-2">
                          <UserRound className="w-5 h-5" />
                        </div>
                        <p className="text-sm font-medium text-gray-800 text-center">Founder</p>
                      </div>
                    )}
                
                    {availableRoles.includes('cofounder') && (
                      <div 
                        onClick={() => handleRoleSelection('cofounder')}
                        className={`w-28 p-3 rounded-lg bg-white border transition-all flex flex-col items-center cursor-pointer ${
                          selectedRole === 'cofounder' 
                            ? 'border-emerald-400 shadow-md bg-emerald-50' 
                            : 'border-gray-200 hover:border-emerald-400 hover:shadow-md'
                        }`}
                      >
                        <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-md flex items-center justify-center mb-2">
                          <UsersRound className="w-5 h-5" />
                        </div>
                        <p className="text-sm font-medium text-gray-800 text-center">Co-Founder</p>
                      </div>
                    )}
                
                    {availableRoles.includes('investor') && (
                      <div 
                        onClick={() => handleRoleSelection('investor')}
                        className={`w-28 p-3 rounded-lg bg-white border transition-all flex flex-col items-center cursor-pointer ${
                          selectedRole === 'investor' 
                            ? 'border-purple-400 shadow-md bg-purple-50' 
                            : 'border-gray-200 hover:border-purple-400 hover:shadow-md'
                        }`}
                      >
                        <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-md flex items-center justify-center mb-2">
                          <DollarSign className="w-5 h-5" />
                        </div>
                        <p className="text-sm font-medium text-gray-800 text-center">Investor</p>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-gray-600 mb-2">
                    No account found for this email.
                  </p>
                  <button
                    type="button"
                    onClick={onSwitchToSignUp}
                    className="text-blue-600 hover:text-blue-700 font-semibold text-sm"
                  >
                    Create an account instead
                  </button>
                </div>
              )}
            </div>
          )}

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
