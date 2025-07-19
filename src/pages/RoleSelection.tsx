import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/hooks/useMultiRoleAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Users, DollarSign, Check } from 'lucide-react';

const RoleSelection: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const roleOptions = [
    {
      value: 'founder' as UserRole,
      title: 'Founder',
      description: 'Build and lead your venture.',
      icon: User
    },
    {
      value: 'cofounder' as UserRole,
      title: 'Co-Founder',
      description: 'Join a venture you believe in',
      icon: Users
    },
    {
      value: 'investor' as UserRole,
      title: 'Investor',
      description: 'Discover and back ventures',
      icon: DollarSign
    }
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (!selectedRole || !user) return;
    
    // Navigate to questionnaire with the selected role
    navigate('/questionnaire', { state: { selectedRole } });
  };

  if (!user) {
    navigate('/auth');
    return null;
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Image */}
      <img
        src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/d634730e9c192afefc41aa3a6538d435b0a01cc3?placeholderIfAbsent=true"
        className="aspect-[1.06] object-contain w-[1440px] absolute z-0 h-[1355px] right-0 bottom-0 max-md:max-w-full"
        alt="Background decoration"
      />
      
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-8">
        {/* Logo */}
        <div className="mb-16">
          <img 
            src="/lovable-uploads/4a5c467a-9b5a-4ece-bba5-fcfefb5c6486.png"
            alt="FindMyCoFounder Logo"
            className="h-8 md:h-10 w-auto mx-auto object-contain"
          />
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-16 space-x-8">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
              <Check className="w-4 h-4 text-white" />
            </div>
            <span className="ml-3 text-sm font-medium text-muted-foreground">Let's get started</span>
          </div>
          
          <div className="w-20 h-0.5 bg-green-500"></div>
          
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
              <Check className="w-4 h-4 text-white" />
            </div>
            <span className="ml-3 text-sm font-medium text-muted-foreground">Tell us who you are</span>
          </div>
          
          <div className="w-20 h-0.5 bg-muted"></div>
          
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-muted border border-muted-foreground flex items-center justify-center">
              <span className="text-sm font-medium text-muted-foreground">3</span>
            </div>
            <span className="ml-3 text-sm font-medium text-muted-foreground">Select your role</span>
          </div>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 max-w-4xl">
          {roleOptions.map((role) => {
            const IconComponent = role.icon;
            const isSelected = selectedRole === role.value;
            
            return (
              <Card
                key={role.value}
                className={`cursor-pointer transition-all duration-200 hover:shadow-lg bg-card/80 backdrop-blur-sm border-2 rounded-2xl ${
                  isSelected 
                    ? 'border-primary shadow-lg scale-105' 
                    : 'border-border hover:border-primary/50'
                }`}
                onClick={() => handleRoleSelect(role.value)}
              >
                <CardHeader className="text-center p-8">
                  <div className="mx-auto mb-6 p-6 rounded-full bg-primary/10">
                    <IconComponent className="h-12 w-12 text-primary" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-foreground mb-3">
                    {role.title}
                  </CardTitle>
                  <CardDescription className="text-muted-foreground text-sm leading-relaxed">
                    {role.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        {/* Continue Button */}
        <div className="flex justify-center">
          <Button
            onClick={handleContinue}
            disabled={!selectedRole}
            size="lg"
            className="px-8 py-3 text-base font-medium rounded-full shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
          >
            {selectedRole ? (
              `Continue as ${roleOptions.find(r => r.value === selectedRole)?.title}`
            ) : (
              'Select a role to continue'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;