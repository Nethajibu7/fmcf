
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { RoleManager } from '@/components/RoleManager';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
      id: 'cofounder',
      title: 'Co-Founder',
      description: 'Join a venture you believe in',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="100" height="80" viewBox="0 0 152 100" fill="none">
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
            <path d="M47.0791 74.3867C50.9002 73.6766 54.8498 72.3047 58.9278 70.1904C71.4025 61.9593 77.7282 51.1782 77.7282 38.1698V36.7657C77.7282 30.6811 76.0906 24.6127 72.7994 18.6895C64.7397 6.29438 54.1915 0 41.4278 0H39.5333C33.4966 0 27.3956 1.74306 21.3268 5.24532C9.3337 13.3635 3.24887 23.8702 3.24887 36.4913V38.4603C3.24887 44.4803 4.96673 50.6133 8.38645 56.7624C15.1135 66.7366 23.4461 72.6275 33.2076 74.3706C28.1342 75.1453 23.0608 76.9851 17.9874 79.8903C9.52638 85.6198 3.63418 92.3338 0.375 100H16.125C21.953 91.6559 29.6915 87.4919 39.3567 87.4919H40.4002C43.3544 87.4919 46.5975 88.0729 49.9369 89.1704C56.1342 92.011 60.7902 95.6101 63.9691 100H79.125C78.4989 98.4345 77.7282 96.9174 76.8773 95.368C68.8979 83.102 58.9438 76.1459 47.0791 74.4028V74.3867ZM16.6709 37.96V36.9755C16.6709 34.6191 17.1365 31.94 18.0676 28.9703C23.1089 18.6088 30.2856 13.5571 40.031 13.5571H40.9461C43.3062 13.5571 45.9232 14.009 48.6525 14.8644C59.1847 19.7224 64.3062 27.0174 64.3062 37.1691V37.6695C64.3062 40.7037 63.664 43.8186 62.4599 46.8367C57.4989 56.4719 50.2741 61.346 40.9461 61.346H40.031C37.687 61.346 35.0539 60.9103 31.9874 60.0065C21.6801 54.9387 16.6709 47.7243 16.6709 37.9438V37.96Z" fill="url(#paint0_linear_148_11082)"/>
            <path d="M121.736 56.3017C118.518 54.5517 115.091 53.2494 111.705 51.8657C109.741 51.0925 107.86 50.1564 106.188 48.8541C102.928 46.2902 103.555 42.1798 107.4 40.552C108.487 40.1043 109.616 39.9415 110.786 39.8601C115.216 39.6159 119.437 40.4299 123.492 42.3019C125.498 43.238 126.166 42.9531 126.835 40.9182C127.546 38.7613 128.131 36.6044 128.8 34.4474C129.218 32.9823 128.716 32.0463 127.295 31.4358C124.704 30.337 122.071 29.5231 119.312 29.1161C115.676 28.5464 115.676 28.5464 115.676 25.0057C115.634 20 115.634 20 110.493 20C109.741 20 108.989 20 108.236 20C105.812 20.0814 105.394 20.4884 105.352 22.8488C105.311 23.9069 105.352 24.965 105.352 26.0231C105.352 29.1568 105.311 29.1161 102.218 30.2149C94.7363 32.8602 90.1388 37.8253 89.6373 45.7612C89.1775 52.761 92.9391 57.5226 98.8741 60.9818C102.51 63.0981 106.564 64.3597 110.41 66.0282C111.914 66.6794 113.335 67.4119 114.631 68.4294C118.351 71.4002 117.682 76.406 113.252 78.278C110.869 79.2954 108.403 79.5396 105.854 79.214C101.883 78.7257 98.1218 77.7083 94.5691 75.9176C92.4794 74.8595 91.8942 75.1443 91.1837 77.342C90.5568 79.2547 90.0134 81.1675 89.4701 83.0803C88.7596 85.6442 89.0104 86.2546 91.5181 87.4755C94.7363 88.9813 98.1636 89.7546 101.674 90.3243C104.433 90.7313 104.516 90.8534 104.558 93.6615C104.558 94.9231 104.558 96.1847 104.6 97.4463C104.6 99.0335 105.394 99.9695 107.066 99.9695C108.989 100.01 110.869 100.01 112.792 99.9695C114.338 99.9288 115.174 99.1148 115.174 97.5684C115.174 95.8591 115.258 94.1091 115.174 92.3998C115.091 90.6499 115.885 89.7546 117.598 89.3069C121.569 88.2488 124.996 86.1732 127.588 83.0803C134.818 74.4118 132.018 61.8772 121.736 56.3017Z" fill="url(#paint1_linear_148_11082)"/>
            <defs>
            <linearGradient id="paint0_linear_148_11082" x1="39.75" y1="0" x2="39.75" y2="100" gradientUnits="userSpaceOnUse">
            <stop stop-color="#205CD3"/>
            <stop offset="1" stop-color="#6734F3"/>
            </linearGradient>
            <linearGradient id="paint1_linear_148_11082" x1="110.375" y1="20" x2="110.375" y2="100" gradientUnits="userSpaceOnUse">
            <stop stop-color="#205CD3"/>
            <stop offset="1" stop-color="#6734F3"/>
            </linearGradient>
            </defs>
         </svg>
      ),
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-transparent',
    },
  ];

  const handleRoleSelect = async (roleId: string) => {
    setSelectedRole(roleId);
    
    // Auto-navigate after selecting role
    if (!user || !onboardingData) {
      toast({
        title: "Missing Data",
        description: "Authentication or onboarding data is missing.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Save role to onboarding_data and auth metadata first
      const { error: onboardingError } = await supabase
        .from('onboarding_data')
        .update({
          role: roleId,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (onboardingError) {
        console.error('Error saving role:', onboardingError);
        toast({
          title: "Error Saving Role",
          description: "Failed to save your role selection. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Update auth metadata
      const { error: metadataError } = await supabase.auth.updateUser({
        data: { role: roleId }
      });

      if (metadataError) {
        console.error('Error updating metadata:', metadataError);
      }

      // Navigate to role-specific questionnaire pages
      if (roleId === 'cofounder') {
        navigate('/cofounder-questionnaire', { 
          state: { 
            onboardingData,
            selectedRole: roleId
          } 
        });
      } else if (roleId === 'investor') {
        navigate('/investor-questionnaire', { 
          state: { 
            onboardingData,
            selectedRole: roleId
          } 
        });
      } else {
        // Default founder questionnaire
        navigate('/questionnaire', { 
          state: { 
            onboardingData,
            selectedRole: roleId
          } 
        });
      }

      toast({
        title: "Role Selected!",
        description: `You've selected ${roleId}. Let's complete your profile.`,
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
                className={`relative p-8 bg-[rgba(32,92,211,0.1)] rounded-3xl shadow-lg cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 transform active:scale-95 ${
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
                   {role.icon}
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

        {/* Auto-navigation message when submitting */}
        {isSubmitting && (
          <div className="w-full max-w-lg animate-fade-in">
            <div className="text-center p-4 bg-blue-50 rounded-2xl border border-blue-200">
              <div className="flex items-center justify-center mb-2">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
                <span className="text-blue-800 font-medium">Processing your selection...</span>
              </div>
              <p className="text-sm text-blue-600">Taking you to the next step</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoleSelection;
