import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building, Users, TrendingUp, Sparkles, ArrowRight } from 'lucide-react';

const roles = [
  {
    id: 'founder',
    title: 'Founder',
    description: 'Shape your entrepreneurial journey with questions about vision, startup ideas, and team-building mindset.',
    icon: Building,
    color: 'from-blue-500 to-indigo-600',
    route: '/founder/questionnaire',
    features: ['Vision & Mission', 'Startup Strategy', 'Leadership Style', 'Market Insights']
  },
  {
    id: 'cofounder',
    title: 'Co-Founder',
    description: 'Define your collaboration style with questions about skills, teamwork, and vision alignment.',
    icon: Users,
    color: 'from-purple-500 to-pink-600',
    route: '/cofounder/questionnaire',
    features: ['Collaboration Skills', 'Team Dynamics', 'Shared Vision', 'Partnership Goals']
  },
  {
    id: 'investor',
    title: 'Investor',
    description: 'Discover investment opportunities with questions about interests, portfolio focus, and value-add approach.',
    icon: TrendingUp,
    color: 'from-emerald-500 to-teal-600',
    route: '/investor/questionnaire',
    features: ['Investment Strategy', 'Portfolio Focus', 'Value Creation', 'Market Analysis']
  }
];

export default function QuestionnaireRoleSelection() {
  const navigate = useNavigate();

  const handleRoleSelect = (route: string) => {
    navigate(route);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground mb-6">
            <Sparkles className="h-5 w-5" />
            <span className="font-medium">Dynamic Questionnaire System</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Choose Your Journey
          </h1>
          <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
            Select your role to begin a personalized questionnaire designed to understand your mindset, readiness, and expectations.
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {roles.map((role) => {
            const IconComponent = role.icon;
            return (
              <Card
                key={role.id}
                className="relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 cursor-pointer group bg-card/80 backdrop-blur-sm"
                onClick={() => handleRoleSelect(role.route)}
              >
                <CardHeader className="text-center pb-6">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r ${role.color} text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className="h-8 w-8" />
                  </div>
                  <CardTitle className="text-2xl font-bold">{role.title}</CardTitle>
                  <CardDescription className="text-base leading-relaxed">
                    {role.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  {/* Features List */}
                  <div className="space-y-2">
                    <p className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                      What You'll Explore:
                    </p>
                    <ul className="space-y-2">
                      {role.features.map((feature, index) => (
                        <li key={index} className="flex items-center text-sm text-muted-foreground">
                          <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${role.color} mr-3`} />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Button */}
                  <Button 
                    className={`w-full bg-gradient-to-r ${role.color} hover:opacity-90 text-white group-hover:shadow-lg transition-all duration-300`}
                    size="lg"
                  >
                    Start {role.title} Journey
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                  </Button>
                </CardContent>

                {/* Decorative elements */}
                <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${role.color} opacity-10 rounded-bl-full`} />
                <div className={`absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr ${role.color} opacity-10 rounded-tr-full`} />
              </Card>
            );
          })}
        </div>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="text-muted-foreground">
            Your responses will help us understand your journey and provide personalized insights.
            <br />
            <span className="text-sm">All questionnaires are designed to be magical, personal, and emotionally engaging.</span>
          </p>
        </div>
      </div>
    </div>
  );
}