
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { User, Users, DollarSign } from 'lucide-react';

interface LocationState {
  onboardingData?: {
    fullName: string;
    email: string;
    phoneNumber: string;
  };
}

const RoleSelection: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const state = location.state as LocationState;
  const onboardingData = state?.onboardingData;

  // Redirect back to onboarding if no data is available
  React.useEffect(() => {
    if (!onboardingData) {
      toast({
        title: "Missing Information",
        description: "Please complete the onboarding form first.",
        variant: "destructive",
      });
      navigate('/onboarding');
    }
  }, [onboardingData, navigate, toast]);

  const roles = [
    {
      id: 'founder',
      title: 'Founder',
      description: 'Build and lead your venture.',
      icon: User,
    },
    {
      id: 'co-founder',
      title: 'Co-Founder',
      description: 'Join a venture you believe in',
      icon: Users,
    },
    {
      id: 'investor',
      title: 'Investor',
      description: 'Discover and back ventures',
      icon: DollarSign,
    },
  ];

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
  };

  const handleSubmit = async () => {
    if (!selectedRole) {
      toast({
        title: "Please select a role",
        description: "You must choose a role to continue.",
        variant: "destructive",
      });
      return;
    }

    if (!user) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to continue.",
        variant: "destructive",
      });
      return;
    }

    if (!onboardingData) {
      toast({
        title: "Missing Data",
        description: "Onboarding data is missing. Please start over.",
        variant: "destructive",
      });
      navigate('/onboarding');
      return;
    }

    setIsSubmitting(true);

    try {
      // Save all data together in a single record
      const { error } = await supabase
        .from('onboarding_data')
        .insert({
          user_id: user.id,
          full_name: onboardingData.fullName,
          email: onboardingData.email,
          phone_number: onboardingData.phoneNumber || null,
          role: selectedRole,
        });

      if (error) {
        console.error('Error saving onboarding data:', error);
        toast({
          title: "Error Saving Data",
          description: "There was an error saving your information. Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Welcome aboard!",
        description: "Your information has been saved successfully.",
      });

      // Navigate to the main app or dashboard
      navigate('/');

    } catch (error) {
      console.error('Unexpected error:', error);
      toast({
        title: "Unexpected Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Don't render the component if onboarding data is missing
  if (!onboardingData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 relative overflow-hidden">
      {/* Background curved lines */}
      <div className="absolute inset-0 overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 800" fill="none">
          <path 
            d="M-100,200 Q300,100 600,300 T1300,250" 
            stroke="rgb(59 130 246 / 0.1)" 
            strokeWidth="2" 
            fill="none"
          />
          <path 
            d="M-200,600 Q200,400 800,500 T1400,450" 
            stroke="rgb(59 130 246 / 0.08)" 
            strokeWidth="2" 
            fill="none"
          />
          <path 
            d="M-50,800 Q350,650 700,750 T1250,700" 
            stroke="rgb(59 130 246 / 0.06)" 
            strokeWidth="2" 
            fill="none"
          />
        </svg>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        {/* Logo */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold">
            FindMy<span className="text-blue-600">CoFounder</span>
          </h1>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-12 w-full max-w-2xl">
          <div className="flex items-center">
            <div className="flex items-center justify-center w-8 h-8 bg-green-500 text-white rounded-full text-sm font-semibold">
              ✓
            </div>
            <span className="ml-3 text-sm font-medium text-gray-600">Let's get started</span>
          </div>
          
          <div className="flex-1 h-px bg-blue-300 mx-4"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-8 h-8 bg-green-500 text-white rounded-full text-sm font-semibold">
              ✓
            </div>
            <span className="ml-3 text-sm font-medium text-gray-600">Tell us who you are</span>
          </div>
          
          <div className="flex-1 h-px bg-blue-300 mx-4"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full text-sm font-semibold">
              3
            </div>
            <span className="ml-3 text-sm font-medium text-gray-900">Select your role</span>
          </div>
        </div>

        {/* Summary of collected data */}
        <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">
            <strong>Name:</strong> {onboardingData.fullName} | 
            <strong> Email:</strong> {onboardingData.email}
            {onboardingData.phoneNumber && (
              <span> | <strong>Phone:</strong> {onboardingData.phoneNumber}</span>
            )}
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mb-8">
          {roles.map((role) => {
            const IconComponent = role.icon;
            return (
              <div
                key={role.id}
                onClick={() => handleRoleSelect(role.id)}
                className={`p-8 bg-white rounded-2xl shadow-lg cursor-pointer transition-all duration-200 hover:shadow-xl hover:scale-105 ${
                  selectedRole === role.id
                    ? 'ring-4 ring-blue-500 bg-blue-50'
                    : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex flex-col items-center text-center">
                  <div className="mb-6">
                    <IconComponent 
                      size={64} 
                      className={`${
                        selectedRole === role.id ? 'text-blue-600' : 'text-blue-500'
                      }`}
                    />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {role.title}
                  </h3>
                  <p className="text-gray-600 text-lg">
                    {role.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue Button */}
        <Button
          onClick={handleSubmit}
          disabled={!selectedRole || isSubmitting}
          className="w-full max-w-lg h-14 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Saving...
            </div>
          ) : (
            'Complete Registration'
          )}
        </Button>
      </div>
    </div>
  );
};

export default RoleSelection;
