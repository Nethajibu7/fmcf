
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import OnboardingLogo from '@/components/onboarding/OnboardingLogo';
import { User, Users, DollarSign, Check } from 'lucide-react';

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
      description: 'Build and lead your venture from the ground up',
      icon: User,
      color: 'from-blue-500 to-purple-600',
      bgColor: 'bg-gradient-to-br from-blue-50 to-purple-50',
    },
    {
      id: 'co-founder',
      title: 'Co-Founder',
      description: 'Join forces with like-minded entrepreneurs',
      icon: Users,
      color: 'from-green-500 to-blue-600',
      bgColor: 'bg-gradient-to-br from-green-50 to-blue-50',
    },
    {
      id: 'investor',
      title: 'Investor',
      description: 'Discover and back the next big opportunity',
      icon: DollarSign,
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-gradient-to-br from-purple-50 to-pink-50',
    },
  ];

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
  };

  const handleContinue = async () => {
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
      // Navigate to questionnaire with all collected data
      navigate('/questionnaire', { 
        state: { 
          onboardingData,
          selectedRole 
        } 
      });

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

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
        {/* Logo */}
        <div className="mb-16">
          {/* <h1 className="text-5xl font-bold text-center">
            FindMy<span className="text-blue-600">CoFounder</span>
          </h1> */}
           <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        <OnboardingLogo />
          <p className="text-gray-600 text-lg text-center mt-4">Choose your path to success</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-16 w-full max-w-3xl">
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 bg-green-500 text-white rounded-full text-sm font-semibold shadow-lg">
              <Check className="w-5 h-5" />
            </div>
            <span className="ml-3 text-sm font-medium text-gray-700">Personal Info</span>
          </div>
          
          <div className="flex-1 h-[5px] bg-gradient-to-r from-green-400 to-blue-400 mx-6"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full text-sm font-semibold shadow-lg animate-pulse">
              3
            </div>
            <span className="ml-3 text-sm font-medium text-blue-600 font-semibold">Select your role</span>
          </div>
          
          {/* <div className="flex-1 h-px bg-gray-300 mx-6"></div> */}
          <div className="flex-1 h-[5px] bg-gray-300 mx-6"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 bg-gray-300 text-gray-500 rounded-full text-sm font-semibold">
              3
            </div>
            {/* <span className="ml-3 text-sm font-medium text-gray-500">Answer Questions</span> */}
          </div>
          
          {/* <div className="flex-1 h-px bg-gray-300 mx-6"></div> */}
          <div className="flex-1 h-[5px] bg-gray-300 mx-6"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 bg-gray-300 text-gray-500 rounded-full text-sm font-semibold">
              4
            </div>
            {/* <span className="ml-3 text-sm font-medium text-gray-500">Dashboard</span> */}
          </div>
        </div>

        {/* Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl mb-12">
          {roles.map((role) => {
            const IconComponent = role.icon;
            const isSelected = selectedRole === role.id;
            return (
              <div
                key={role.id}
                onClick={() => handleRoleSelect(role.id)}
                className={`relative p-8 bg-white rounded-3xl shadow-lg cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 transform ${
                  isSelected
                    ? 'ring-4 ring-blue-500 shadow-2xl scale-105'
                    : 'hover:bg-gray-50'
                }`}
              >
                {/* Selection indicator */}
                {isSelected && (
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg animate-scale-in">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                )}
                
                <div className="flex flex-col items-center text-center">
                  <div className={`mb-6 p-4 rounded-2xl ${role.bgColor}`}>
                    <IconComponent 
                      size={48} 
                      className={`bg-gradient-to-br ${role.color} bg-clip-text text-transparent`}
                      style={{
                        background: `linear-gradient(135deg, ${role.color.split(' ')[1]}, ${role.color.split(' ')[3]})`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                      }}
                    />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {role.title}
                  </h3>
                  <p className="text-gray-600 text-lg leading-relaxed">
                    {role.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue Button - Only show when role is selected */}
        {selectedRole && (
          <div className="w-full max-w-lg animate-fade-in">
            <Button
              onClick={handleContinue}
              disabled={isSubmitting}
              className="w-full h-16 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                  Processing...
                </div>
              ) : (
                <>
                  Continue to Questions
                  <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5-5 5M6 12h12" />
                  </svg>
                </>
              )}
            </Button>
          </div>
        )}

        {/* Selected role info */}
        {selectedRole && (
          <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-200 animate-fade-in">
            <p className="text-sm text-blue-800 text-center">
              <strong>Selected Role:</strong> {roles.find(r => r.id === selectedRole)?.title}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoleSelection;
