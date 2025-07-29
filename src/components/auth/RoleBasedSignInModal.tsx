import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useMultiRoleProfiles, UserRole } from '@/hooks/useMultiRoleProfiles';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Building, Users, TrendingUp, ArrowRight } from 'lucide-react';

interface RoleBasedSignInModalProps {
  open: boolean;
  onClose: () => void;
}

const roleConfig = {
  founder: {
    title: 'Founder',
    description: 'Start and lead ventures',
    icon: Building,
    route: '/founder-dashboard',
    color: 'bg-blue-500'
  },
  cofounder: {
    title: 'Co-Founder',
    description: 'Partner with other founders',
    icon: Users,
    route: '/cofounder-dashboard',
    color: 'bg-green-500'
  },
  investor: {
    title: 'Investor',
    description: 'Invest in promising ventures',
    icon: TrendingUp,
    route: '/investor-dashboard',
    color: 'bg-purple-500'
  }
};

export const RoleBasedSignInModal: React.FC<RoleBasedSignInModalProps> = ({ open, onClose }) => {
  const [step, setStep] = useState<'signin' | 'role-selection'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signIn } = useAuth();
  const { profiles, hasProfile, loading: profilesLoading } = useMultiRoleProfiles();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signIn(email, password, 'founder');
      
      if (error) {
        toast({
          title: 'Sign In Failed',
          description: error.message,
          variant: 'destructive'
        });
        return;
      }

      setStep('role-selection');
    } catch (err) {
      toast({
        title: 'Error',
        description: 'An unexpected error occurred',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    if (!hasProfile(role)) {
      // Redirect to create profile for this role
      localStorage.setItem('pendingRole', role);
      navigate('/role-selection');
      onClose();
      
      toast({
        title: 'Complete Your Profile',
        description: `Please complete your ${roleConfig[role].title} profile to continue.`,
      });
      return;
    }

    // Store the selected role in localStorage
    localStorage.setItem('selectedRole', role);
    
    // Navigate to the appropriate dashboard
    navigate(roleConfig[role].route);
    onClose();
    
    toast({
      title: 'Welcome!',
      description: `Signed in as ${roleConfig[role].title}`,
    });
  };

  const resetModal = () => {
    setStep('signin');
    setEmail('');
    setPassword('');
    setLoading(false);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  if (step === 'signin') {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Sign In</DialogTitle>
            <DialogDescription>
              Enter your credentials to access your account
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Select Your Role</DialogTitle>
          <DialogDescription>
            Choose which role you'd like to access
          </DialogDescription>
        </DialogHeader>
        
        {profilesLoading ? (
          <div className="text-center py-8">Loading your profiles...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(Object.keys(roleConfig) as UserRole[]).map((role) => {
              const config = roleConfig[role];
              const Icon = config.icon;
              const hasRoleProfile = hasProfile(role);
              
              return (
                <Card 
                  key={role} 
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    hasRoleProfile ? 'border-primary' : 'border-muted opacity-60'
                  }`}
                  onClick={() => hasRoleProfile && handleRoleSelect(role)}
                >
                  <CardHeader className="text-center">
                    <div className={`w-12 h-12 rounded-full ${config.color} flex items-center justify-center mx-auto mb-2`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="flex items-center justify-center gap-2">
                      {config.title}
                      {hasRoleProfile && (
                        <Badge variant="secondary" className="text-xs">
                          Available
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>{config.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    {hasRoleProfile ? (
                      <Button variant="outline" className="w-full">
                        Access Dashboard
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    ) : (
                      <Button variant="ghost" disabled className="w-full">
                        Profile Required
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};