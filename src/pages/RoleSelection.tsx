import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Check } from 'lucide-react';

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

  useEffect(() => {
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
      svgIcon: '/icons/founder-icon.svg',
      bgColor: 'bg-gradient-to-br from-blue-50 to-purple-50',
    },
    {
      id: 'co-founder',
      title: 'Co-Founder',
      description: 'Join a venture you believe in',
      svgIcon: '/icons/cofounder-icon.svg',
      bgColor: 'bg-gradient-to-br from-green-50 to-blue-50',
    },
    {
      id: 'investor',
      title: 'Investor',
      description: 'Discover and back ventures',
      svgIcon: '/icons/investor-icon.svg',
      bgColor: 'bg-gradient-to-br from-purple-50 to-pink-50',
    },
  ];

  const handleRoleSelect = (roleId: string) => setSelectedRole(roleId);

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

    setIsSubmitting(true);
    try {
      navigate('/questionnaire', {
        state: { onboardingData, selectedRole },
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

  if (!onboardingData) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 relative overflow-hidden">
      {/* Background curves */}
      <div className="absolute inset-0 overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 800" fill="none">
          <path d="M-100,200 Q300,100 600,300 T1300,250" stroke="rgb(59 130 246 / 0.1)" strokeWidth="2" />
          <path d="M-200,600 Q200,400 800,500 T1400,450" stroke="rgb(59 130 246 / 0.08)" strokeWidth="2" />
          <path d="M-50,800 Q350,650 700,750 T1250,700" stroke="rgb(59 130 246 / 0.06)" strokeWidth="2" />
        </svg>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
        {/* Logo */}
        <div className="mb-16">
          <img
            src="/lovable-uploads/4a5c467a-9b5a-4ece-bba5-fcfefb5c6486.png"
            alt="FindMyCoFounder Logo"
            className="h-8 md:h-10 w-auto mx-auto object-contain"
          />
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center mb-16 w-full max-w-3xl">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg">
              <Check className="w-5 h-5" />
            </div>
            <span className="ml-3 text-sm text-gray-700">Personal Info</span>
          </div>

          <div className="flex-1 h-[5px] bg-gradient-to-r from-green-400 to-blue-400 mx-6"></div>

          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg animate-pulse">
              3
            </div>
            <span className="ml-3 text-sm font-medium text-blue-600">Select your role</span>
          </div>

          <div className="flex-1 h-[5px] bg-gray-300 mx-6"></div>

          <div className="w-10 h-10 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center">4</div>
          <div className="flex-1 h-[5px] bg-gray-300 mx-6"></div>
          <div className="w-10 h-10 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center">5</div>
        </div>

        {/* Role cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl mb-12">
          {roles.map((role) => {
            const isSelected = selectedRole === role.id;
            return (
              <div
                key={role.id}
                onClick={() => handleRoleSelect(role.id)}
                className={`relative p-8 rounded-3xl shadow-lg cursor-pointer transition-all duration-300 ${
                  isSelected
                    ? 'ring-4 ring-blue-500 shadow-2xl scale-105'
                    : 'hover:bg-gray-50'
                }`}
              >
                {isSelected && (
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                )}
                <div className="flex flex-col items-center text-center">
                  <div className={`mb-6 p-4 rounded-2xl ${role.bgColor}`}>
                    <img
                      src={role.svgIcon}
                      alt={`${role.title} Icon`}
                      className="w-12 h-12 object-contain"
                    />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">{role.title}</h3>
                  <p className="text-gray-600 text-lg leading-relaxed">{role.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue button */}
        {selectedRole && (
          <div className="w-full max-w-lg">
            <Button
              onClick={handleContinue}
              disabled={isSubmitting}
              className="w-full h-16 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                  Processing...
                </div>
              ) : (
                <>
                  Continue
                  <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5-5 5M6 12h12" />
                  </svg>
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoleSelection;
