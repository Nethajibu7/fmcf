import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building, Users, TrendingUp, Sparkles, ArrowRight } from 'lucide-react';

interface Role {
  id: string;
  title: string;
  description: string;
  detailedDescription: string;
  icon: React.ReactNode;
  color: string;
  bgGradient: string;
  route: string;
}

const RoleSelectionQuestionnaire: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const roles: Role[] = [
    {
      id: 'founder',
      title: 'Founder',
      description: 'Visionary Leader',
      detailedDescription: 'You have the vision and drive to build something from scratch. Ready to turn ideas into reality.',
      icon: <Building className="h-8 w-8" />,
      color: 'text-purple-600',
      bgGradient: 'from-purple-500 to-indigo-600',
      route: '/founder/questionnaire'
    },
    {
      id: 'cofounder',
      title: 'Co-Founder',
      description: 'Collaborative Builder',
      detailedDescription: 'You thrive in partnerships and bring essential skills to complement founding teams.',
      icon: <Users className="h-8 w-8" />,
      color: 'text-blue-600',
      bgGradient: 'from-blue-500 to-cyan-600',
      route: '/cofounder/questionnaire'
    },
    {
      id: 'investor',
      title: 'Investor',
      description: 'Strategic Capital Partner',
      detailedDescription: 'You provide not just funding, but valuable insights and networks to help startups grow.',
      icon: <TrendingUp className="h-8 w-8" />,
      color: 'text-emerald-600',
      bgGradient: 'from-emerald-500 to-teal-600',
      route: '/investor/questionnaire'
    }
  ];

  const handleRoleSelect = (role: Role) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    setSelectedRole(role.id);
    setIsAnimating(true);
    
    // Add a magical delay before navigation
    setTimeout(() => {
      navigate(role.route);
    }, 800);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h2>
            <p className="text-gray-600 mb-6">Please sign in to continue with your questionnaire.</p>
            <Button onClick={() => navigate('/auth')} className="w-full">
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-6">
            <Sparkles className="h-8 w-8 text-purple-600" />
            <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Choose Your Journey
            </h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Every great story begins with understanding who you are. 
            Select the role that best describes your entrepreneurial journey.
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {roles.map((role) => (
            <Card 
              key={role.id}
              className={`relative overflow-hidden border-2 transition-all duration-500 cursor-pointer group hover:shadow-2xl hover:scale-105 ${
                selectedRole === role.id 
                  ? 'border-transparent shadow-2xl scale-105' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => handleRoleSelect(role)}
            >
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${role.bgGradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
              
              {/* Selection Indicator */}
              {selectedRole === role.id && (
                <div className={`absolute inset-0 bg-gradient-to-br ${role.bgGradient} opacity-5`} />
              )}
              
              <CardHeader className="relative z-10 pb-4">
                <div className="flex items-center justify-center mb-4">
                  <div className={`p-4 rounded-full bg-gradient-to-br ${role.bgGradient} text-white shadow-lg`}>
                    {role.icon}
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-center text-gray-900 mb-2">
                  {role.title}
                </h3>
                <p className={`text-center font-medium ${role.color}`}>
                  {role.description}
                </p>
              </CardHeader>
              
              <CardContent className="relative z-10 pt-0">
                <p className="text-gray-600 text-center leading-relaxed mb-6">
                  {role.detailedDescription}
                </p>
                
                <div className="flex justify-center">
                  <Button 
                    variant="outline" 
                    className={`group/btn border-2 hover:bg-gradient-to-r ${role.bgGradient} hover:text-white hover:border-transparent transition-all duration-300`}
                  >
                    Start Journey
                    <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform duration-300" />
                  </Button>
                </div>
              </CardContent>
              
              {/* Selection Animation */}
              {selectedRole === role.id && isAnimating && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/90">
                  <div className="text-center">
                    <div className={`animate-spin rounded-full h-12 w-12 border-4 border-transparent border-t-current ${role.color} mx-auto mb-4`} />
                    <p className="text-lg font-medium text-gray-900">Preparing your questionnaire...</p>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center">
          <p className="text-gray-500 mb-4">
            Not sure which role fits you best? Don't worry - you can always add more roles later.
          </p>
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="text-gray-600 hover:text-gray-900"
          >
            ← Go Back
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionQuestionnaire;