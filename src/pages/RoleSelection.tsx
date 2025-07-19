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
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Choose Your Role
          </h1>
          <p className="text-gray-600">
            Select your role to get started
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {roleOptions.map((role) => {
            const IconComponent = role.icon;
            const isSelected = selectedRole === role.value;
            
            return (
              <div
                key={role.value}
                className={`cursor-pointer p-6 border-2 rounded-lg transition-all ${
                  isSelected 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
                onClick={() => handleRoleSelect(role.value)}
              >
                <div className="text-center">
                  <div className={`mx-auto mb-4 p-3 rounded-full w-16 h-16 flex items-center justify-center ${
                    isSelected ? 'bg-blue-500' : 'bg-gray-100'
                  }`}>
                    <IconComponent className={`h-8 w-8 ${
                      isSelected ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {role.title}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {role.description}
                  </p>
                  {isSelected && (
                    <div className="mt-3 text-blue-600 font-medium text-sm">
                      ✓ Selected
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center">
          <Button
            onClick={handleContinue}
            disabled={!selectedRole}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {selectedRole ? (
              `Continue as ${roleOptions.find(r => r.value === selectedRole)?.title.replace(/[🌟🤝💼] /, '')}`
            ) : (
              'Please select a role'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;