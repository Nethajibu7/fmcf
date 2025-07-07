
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
      description: 'Build and lead your venture.',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="100" height="80" viewBox="0 0 80 100" fill="none">
          <path d="M47.4455 74.3867C51.3272 73.6766 55.3395 72.3047 59.4822 70.1904C72.155 61.9593 78.581 51.1782 78.581 38.1698V36.7657C78.581 30.6811 76.9175 24.6127 73.574 18.6895C65.3864 6.29438 54.6708 0 41.7044 0H39.7799C33.6473 0 27.4495 1.74306 21.2844 5.24532C9.1009 13.3635 2.91948 23.8702 2.91948 36.4913V38.4603C2.91948 44.4803 4.66461 50.6133 8.13862 56.7624C14.9725 66.7366 23.4373 72.6275 33.3537 74.3706C28.1998 75.1453 23.0459 76.9851 17.892 79.8903C9.29664 85.6198 3.31091 92.3338 0 100H16C21.9205 91.6559 29.7819 87.4919 39.6004 87.4919H40.6605C43.6616 87.4919 46.9562 88.0729 50.3486 89.1704C56.6442 92.011 61.3741 95.6101 64.6035 100H80C79.3639 98.4345 78.581 96.9174 77.7166 95.368C69.6106 83.102 59.4985 76.1459 47.4455 74.4028V74.3867ZM16.5545 37.96V36.9755C16.5545 34.6191 17.0275 31.94 17.9735 28.9703C23.0948 18.6088 30.3853 13.5571 40.2855 13.5571H41.2151C43.6126 13.5571 46.2712 14.009 49.0439 14.8644C59.7431 19.7224 64.946 27.0174 64.946 37.1691V37.6695C64.946 40.7037 64.2936 43.8186 63.0704 46.8367C58.0306 56.4719 50.6911 61.346 41.2151 61.346H40.2855C37.9042 61.346 35.2294 60.9103 32.1142 60.0065C21.6432 54.9387 16.5545 47.7243 16.5545 37.9438V37.96Z" fill="url(#paint0_linear_founder)" />
          <defs>
            <linearGradient id="paint0_linear_founder" x1="40" y1="0" x2="40" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#205CD3" />
              <stop offset="1" stopColor="#6734F3" />
            </linearGradient>
          </defs>
        </svg>
      ),
      color: 'from-blue-500 to-purple-600',
      bgColor: 'bg-transparent',
    },
    {
      id: 'co-founder',
      title: 'Co-Founder',
      description: 'Join a venture you believe in',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="152" height="100" viewBox="0 0 152 100" fill="none">
<path d="M47.0791 74.3867C50.9002 73.6766 54.8498 72.3047 58.9278 70.1904C71.4025 61.9593 77.7282 51.1782 77.7282 38.1698V36.7657C77.7282 30.6811 76.0906 24.6127 72.7994 18.6895C64.7397 6.29438 54.1915 0 41.4278 0H39.5333C33.4966 0 27.3956 1.74306 21.3268 5.24532C9.3337 13.3635 3.24887 23.8702 3.24887 36.4913V38.4603C3.24887 44.4803 4.96673 50.6133 8.38645 56.7624C15.1135 66.7366 23.4461 72.6275 33.2076 74.3706C28.1342 75.1453 23.0608 76.9851 17.9874 79.8903C9.52638 85.6198 3.63418 92.3338 0.375 100H16.125C21.953 91.6559 29.6915 87.4919 39.3567 87.4919H40.4002C43.3544 87.4919 46.5975 88.0729 49.9369 89.1704C56.1342 92.011 60.7902 95.6101 63.9691 100H79.125C78.4989 98.4345 77.7282 96.9174 76.8773 95.368C68.8979 83.102 58.9438 76.1459 47.0791 74.4028V74.3867ZM16.6709 37.96V36.9755C16.6709 34.6191 17.1365 31.94 18.0676 28.9703C23.1089 18.6088 30.2856 13.5571 40.031 13.5571H40.9461C43.3062 13.5571 45.9232 14.009 48.6525 14.8644C59.1847 19.7224 64.3062 27.0174 64.3062 37.1691V37.6695C64.3062 40.7037 63.664 43.8186 62.4599 46.8367C57.4989 56.4719 50.2741 61.346 40.9461 61.346H40.031C37.687 61.346 35.0539 60.9103 31.9874 60.0065C21.6801 54.9387 16.6709 47.7243 16.6709 37.9438V37.96Z" fill="url(#paint0_linear_148_11074)"/>
<path d="M126.192 79.8295C129.224 79.2703 132.359 78.19 135.595 76.525C145.496 70.043 150.516 61.5528 150.516 51.3087V50.2029C150.516 45.4114 149.217 40.6325 146.605 35.968C140.208 26.2068 131.837 21.25 121.707 21.25H120.203C115.412 21.25 110.57 22.6227 105.753 25.3807C96.2351 31.7737 91.4058 40.0478 91.4058 49.9869V51.5375C91.4058 56.2782 92.7692 61.108 95.4833 65.9504C100.822 73.8051 107.435 78.4442 115.183 79.8168C111.156 80.4269 107.13 81.8758 103.103 84.1636C96.388 88.6756 91.7116 93.9628 89.125 100H101.625C106.25 93.429 112.392 90.1499 120.063 90.1499H120.891C123.236 90.1499 125.81 90.6074 128.46 91.4717C133.378 93.7086 137.074 96.5429 139.596 100H151.625C151.128 98.7671 150.516 97.5724 149.841 96.3523C143.508 86.6928 135.608 81.2149 126.192 79.8422V79.8295ZM102.058 51.1435V50.3682C102.058 48.5125 102.428 46.4027 103.167 44.0641C107.168 35.9044 112.864 31.9262 120.598 31.9262H121.324C123.197 31.9262 125.274 32.2821 127.441 32.9557C135.799 36.7814 139.864 42.5262 139.864 50.5207V50.9147C139.864 53.3041 139.354 55.7571 138.399 58.1339C134.461 65.7216 128.727 69.56 121.324 69.56H120.598C118.738 69.56 116.648 69.2168 114.214 68.5051C106.034 64.5142 102.058 58.8329 102.058 51.1308V51.1435Z" fill="url(#paint1_linear_148_11074)"/>
<defs>
<linearGradient id="paint0_linear_148_11074" x1="39.75" y1="0" x2="39.75" y2="100" gradientUnits="userSpaceOnUse">
<stop stop-color="#205CD3"/>
<stop offset="1" stop-color="#6734F3"/>
</linearGradient>
<linearGradient id="paint1_linear_148_11074" x1="120.375" y1="21.25" x2="120.375" y2="100" gradientUnits="userSpaceOnUse">
<stop stop-color="#205CD3"/>
<stop offset="1" stop-color="#6734F3"/>
</linearGradient>
</defs>
</svg>
      ),
      color: 'from-green-500 to-blue-600',
      bgColor: 'bg-transparent',
    },
 {
      id: 'investor',
      title: 'Investor',
      description: 'Discover and back ventures',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="100" height="80" viewBox="0 0 132 100" fill="none">
          <path d="M47.0791 74.3867C50.9002 ... (TRUNCATED)" fill="url(#paint0_linear_investor)" />
          <path d="M121.736 56.3017C118.518 ... (TRUNCATED)" fill="url(#paint1_linear_investor)" />
          <defs>
            <linearGradient id="paint0_linear_investor" x1="39.75" y1="0" x2="39.75" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#205CD3" />
              <stop offset="1" stopColor="#6734F3" />
            </linearGradient>
            <linearGradient id="paint1_linear_investor" x1="110.375" y1="20" x2="110.375" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#205CD3" />
              <stop offset="1" stopColor="#6734F3" />
            </linearGradient>
          </defs>
        </svg>
      ),
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-transparent',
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
      {/* <div className="absolute inset-0 overflow-hidden">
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
      </div> */}

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
        {/* Logo */}
        <div className="mb-16">
        <img 
            src="/lovable-uploads/4a5c467a-9b5a-4ece-bba5-fcfefb5c6486.png"
            alt="FindMyCoFounder Logo"
            className="h-8 md:h-10 w-auto mx-auto object-contain"
          />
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
              4
            </div>
            {/* <span className="ml-3 text-sm font-medium text-gray-500">Answer Questions</span> */}
          </div>
          
          {/* <div className="flex-1 h-px bg-gray-300 mx-6"></div> */}
          <div className="flex-1 h-[5px] bg-gray-300 mx-6"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 bg-gray-300 text-gray-500 rounded-full text-sm font-semibold">
              5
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
                className={`relative p-8 bg-[rgba(32,92,211,0.1)] rounded-3xl shadow-lg cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 transform ${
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
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 80 100"
                    className="w-12 h-12"
                    fill="none"
                  >
                    <path
                      d="M47.4455 74.3867C51.3272 73.6766 55.3395 72.3047 59.4822 70.1904C72.155 61.9593 78.581 51.1782 78.581 38.1698V36.7657C78.581 30.6811 76.9175 24.6127 73.574 18.6895C65.3864 6.29438 54.6708 0 41.7044 0H39.7799C33.6473 0 27.4495 1.74306 21.2844 5.24532C9.1009 13.3635 2.91948 23.8702 2.91948 36.4913V38.4603C2.91948 44.4803 4.66461 50.6133 8.13862 56.7624C14.9725 66.7366 23.4373 72.6275 33.3537 74.3706C28.1998 75.1453 23.0459 76.9851 17.892 79.8903C9.29664 85.6198 3.31091 92.3338 0 100H16C21.9205 91.6559 29.7819 87.4919 39.6004 87.4919H40.6605C43.6616 87.4919 46.9562 88.0729 50.3486 89.1704C56.6442 92.011 61.3741 95.6101 64.6035 100H80C79.3639 98.4345 78.581 96.9174 77.7166 95.368C69.6106 83.102 59.4985 76.1459 47.4455 74.4028V74.3867ZM16.5545 37.96V36.9755C16.5545 34.6191 17.0275 31.94 17.9735 28.9703C23.0948 18.6088 30.3853 13.5571 40.2855 13.5571H41.2151C43.6126 13.5571 46.2712 14.009 49.0439 14.8644C59.7431 19.7224 64.946 27.0174 64.946 37.1691V37.6695C64.946 40.7037 64.2936 43.8186 63.0704 46.8367C58.0306 56.4719 50.6911 61.346 41.2151 61.346H40.2855C37.9042 61.346 35.2294 60.9103 32.1142 60.0065C21.6432 54.9387 16.5545 47.7243 16.5545 37.9438V37.96Z"
                      fill="url(#paint0_linear_148_11068)"
                    />
                    <defs>
                      <linearGradient id="paint0_linear_148_11068" x1="40" y1="0" x2="40" y2="100" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#205CD3" />
                        <stop offset="1" stopColor="#6734F3" />
                      </linearGradient>
                    </defs>
                  </svg>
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
