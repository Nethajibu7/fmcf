
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { UserRound, UsersRound, DollarSign } from 'lucide-react';

interface SignupFormProps {
  onSubmitSuccess: () => void;
  onSwitchToSignIn?: () => void;
}

export const SignupForm: React.FC<SignupFormProps> = ({ onSubmitSuccess, onSwitchToSignIn }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    rememberMe: false,
  });
  const [selectedRole, setSelectedRole] = useState<'founder' | 'cofounder' | 'investor' | null>(null);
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

    if (!selectedRole) {
      toast({
        title: "Role Required",
        description: "Please select your role before creating an account.",
        variant: "destructive",
      });
      return;
    }

    console.log('Signing up with data:', {
      email: formData.email,
      password: formData.password ? '[PROVIDED]' : '[MISSING]'
    });

    setLoading(true);

    try {
      const { error } = await signUp(formData.email, formData.password, selectedRole);
      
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
          setFormData({ email: '', password: '', confirmPassword: '', rememberMe: false });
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
        setFormData({ email: '', password: '', confirmPassword: '', rememberMe: false });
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
        {/* Role Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-600 mb-4 text-center">
            Choose your role to get started
          </label>
          
          <div className="flex justify-center gap-4 flex-wrap">
            {/* Founder */}
            <div 
              onClick={() => setSelectedRole('founder')}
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
        
            {/* Co-Founder */}
            <div 
              onClick={() => setSelectedRole('cofounder')}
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
        
            {/* Investor */}
            <div 
              onClick={() => setSelectedRole('investor')}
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
          </div>
        </div>

        <div>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Email Address"
            className="w-full p-6 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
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
            className="w-full p-6 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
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
            className="w-full p-6 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400 text-base"
            required
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 h-12 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold text-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>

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
      </div>
    </>
  );
};
