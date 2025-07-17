
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useMultiRoleAuth, UserRole } from '@/hooks/useMultiRoleAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Users, TrendingUp, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const AddRole: React.FC = () => {
  const { user } = useAuth();
  const { userRoles } = useMultiRoleAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const roleOptions = [
    {
      value: 'founder' as UserRole,
      title: 'Founder',
      description: 'Looking to build and scale your startup',
      icon: Building,
      color: 'bg-blue-50 border-blue-200 hover:bg-blue-100'
    },
    {
      value: 'cofounder' as UserRole,
      title: 'Co-Founder',
      description: 'Seeking co-founders to join your venture',
      icon: Users,
      color: 'bg-green-50 border-green-200 hover:bg-green-100'
    },
    {
      value: 'investor' as UserRole,
      title: 'Investor',
      description: 'Looking to invest in promising startups',
      icon: TrendingUp,
      color: 'bg-purple-50 border-purple-200 hover:bg-purple-100'
    }
  ];

  // Filter out roles the user already has
  const availableRoles = roleOptions.filter(role => !userRoles.includes(role.value));

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (!selectedRole) return;
    
    // Navigate to questionnaire with the selected role
    navigate('/questionnaire', { state: { selectedRole } });
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (!user) {
    navigate('/auth');
    return null;
  }

  if (availableRoles.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>All Roles Added</CardTitle>
            <CardDescription>
              You already have all available roles in your account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleBack} className="w-full">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New Role</h1>
          <p className="text-gray-600">Choose an additional role for your account</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {availableRoles.map((role) => {
            const IconComponent = role.icon;
            const isSelected = selectedRole === role.value;
            
            return (
              <Card
                key={role.value}
                className={`cursor-pointer transition-all duration-200 ${
                  isSelected 
                    ? 'ring-2 ring-blue-500 bg-blue-50 border-blue-200' 
                    : role.color
                }`}
                onClick={() => handleRoleSelect(role.value)}
              >
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4 p-3 rounded-full bg-white shadow-sm">
                    <IconComponent className="h-8 w-8 text-gray-700" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-gray-900">
                    {role.title}
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    {role.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        <div className="flex justify-center space-x-4">
          <Button
            variant="outline"
            onClick={handleBack}
            className="px-8"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!selectedRole}
            className="px-8"
          >
            Continue with {selectedRole && roleOptions.find(r => r.value === selectedRole)?.title}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddRole;
