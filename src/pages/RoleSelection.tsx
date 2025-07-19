import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/hooks/useMultiRoleAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Users, TrendingUp } from 'lucide-react';

const RoleSelection: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const roleOptions = [
    {
      value: 'founder' as UserRole,
      title: '🌟 Founder',
      description: 'Build and scale your own startup',
      icon: Building,
      gradient: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-gradient-to-br from-blue-50 to-cyan-50',
      borderColor: 'border-blue-200 hover:border-blue-300',
      emoji: '🌟'
    },
    {
      value: 'cofounder' as UserRole,
      title: '🤝 Co-Founder',
      description: 'Partner with ambitious entrepreneurs',
      icon: Users,
      gradient: 'from-green-500 to-emerald-500',
      bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50',
      borderColor: 'border-green-200 hover:border-green-300',
      emoji: '🤝'
    },
    {
      value: 'investor' as UserRole,
      title: '💼 Investor',
      description: 'Discover and fund promising ventures',
      icon: TrendingUp,
      gradient: 'from-purple-500 to-violet-500',
      bgColor: 'bg-gradient-to-br from-purple-50 to-violet-50',
      borderColor: 'border-purple-200 hover:border-purple-300',
      emoji: '💼'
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
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Choose Your Superpower! ✨
          </h1>
          <p className="text-lg text-muted-foreground">
            Select your role to unlock a personalized experience
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {roleOptions.map((role) => {
            const IconComponent = role.icon;
            const isSelected = selectedRole === role.value;
            
            return (
              <Card
                key={role.value}
                className={`cursor-pointer transition-all duration-300 transform hover:scale-105 hover:shadow-lg ${
                  isSelected 
                    ? 'ring-2 ring-primary ring-offset-2 shadow-xl scale-105' 
                    : 'hover:shadow-md'
                } ${role.bgColor} ${role.borderColor} border-2`}
                onClick={() => handleRoleSelect(role.value)}
              >
                <CardHeader className="text-center pb-4">
                  <div className={`mx-auto mb-6 p-4 rounded-full bg-gradient-to-r ${role.gradient} shadow-lg`}>
                    <IconComponent className="h-10 w-10 text-white" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-foreground mb-2">
                    {role.title}
                  </CardTitle>
                  <CardDescription className="text-muted-foreground text-base">
                    {role.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  {isSelected && (
                    <div className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium animate-fade-in">
                      Selected ✓
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="flex justify-center">
          <Button
            onClick={handleContinue}
            disabled={!selectedRole}
            size="lg"
            className="px-12 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transform transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {selectedRole ? (
              <>
                Continue as {roleOptions.find(r => r.value === selectedRole)?.emoji} {roleOptions.find(r => r.value === selectedRole)?.title.replace(/[🌟🤝💼] /, '')}
              </>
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