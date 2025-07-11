
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface SignupFormProps {
  onSubmitSuccess: () => void;
  onSwitchToSignIn?: () => void;
}

export const SignupForm: React.FC<SignupFormProps> = ({ onSubmitSuccess, onSwitchToSignIn }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rememberMe: false,
  });
  const [loading, setLoading] = useState(false);

  const { signUp } = useAuth();
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Enhanced validation
    if (!formData.name.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter your full name.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.email.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.password) {
      toast({
        title: "Missing Information",
        description: "Please enter a password.",
        variant: "destructive",
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Password Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    console.log('Signing up with data:', {
      email: formData.email,
      password: formData.password ? '[PROVIDED]' : '[MISSING]',
      name: formData.name
    });

    setLoading(true);

    try {
      const { error } = await signUp(formData.email, formData.password, formData.name);
      
      console.log('Signup result:', { error });
      
      if (error) {
        console.error('Signup error:', error);
        
        if (error.needsConfirmation) {
          toast({
            title: "Account Created! 🎉",
            description: error.message,
            duration: 10000, // Longer duration for important info
          });
          onSubmitSuccess();
          setFormData({ name: '', email: '', password: '', confirmPassword: '', rememberMe: false });
        } else {
          toast({
            title: "Signup Issue",
            description: error.message || "Failed to create account. Please try again.",
            variant: "destructive",
            duration: 8000,
          });
        }
      } else {
        toast({
          title: "Welcome! 🎉",
          description: "Account created successfully. Redirecting you now...",
        });
        onSubmitSuccess();
        setFormData({ name: '', email: '', password: '', confirmPassword: '', rememberMe: false });
      }
    } catch (error) {
      console.error('Unexpected signup error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred during signup.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-white text-gray-500 font-medium">or</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Full Name"
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
            required
          />
        </div>

        <div>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Email Address"
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
            required
          />
        </div>

        <div>
          <Input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Password (min. 6 characters)"
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
            required
          />
        </div>

        <div>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            placeholder="Confirm Password"
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
            required
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold text-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>

      {/* Enhanced Help Section */}
      <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
        <div className="flex items-start space-x-3">
          <div className="text-blue-600 text-lg">📧</div>
          <div>
            <h4 className="text-sm font-semibold text-blue-900">What happens next?</h4>
            <p className="text-xs text-blue-800 mt-1">
              You'll receive a confirmation email. Click the link to activate your account, then you can sign in!
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-6">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="rememberMe"
            name="rememberMe"
            checked={formData.rememberMe}
            onCheckedChange={(checked) => 
              setFormData(prev => ({ ...prev, rememberMe: checked as boolean }))
            }
          />
          <Label htmlFor="rememberMe" className="text-sm text-gray-600">
            Remember me
          </Label>
        </div>
        <button className="text-sm text-[#000] hover:text-blue-700 font-medium px-4 py-2 rounded">
          Forgot password?
        </button>
      </div>

      <div className="mt-6 text-left">
        <p className="text-sm text-gray-600">
          Already have an account?{' '}
          <button 
            type="button"
            onClick={onSwitchToSignIn}
            className="text-[#000] hover:text-blue-700 font-semibold"
          >
            Sign in
          </button>
        </p>
      </div>
    </>
  );
};
