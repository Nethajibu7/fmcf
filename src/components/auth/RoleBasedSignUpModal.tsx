import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useMultiRoleProfiles, UserRole } from '@/hooks/useMultiRoleProfiles';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Building, Users, TrendingUp, ArrowLeft } from 'lucide-react';

interface RoleBasedSignUpModalProps {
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

export const RoleBasedSignUpModal: React.FC<RoleBasedSignUpModalProps> = ({ open, onClose }) => {
  const [step, setStep] = useState<'role-selection' | 'signup' | 'profile-creation'>('role-selection');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [signupData, setSignupData] = useState({
    email: '',
    password: '',
    fullName: ''
  });
  const [profileData, setProfileData] = useState({
    full_name: '',
    bio: '',
    company_name: '',
    tagline: '',
    industry: '',
    skills: '',
    industry_interest: '',
    investment_range: '',
    sectors_of_interest: ''
  });
  const [loading, setLoading] = useState(false);
  
  const { signUp } = useAuth();
  const { createProfile } = useMultiRoleProfiles();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep('signup');
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signUp(signupData.email, signupData.password, selectedRole);
      
      if (error) {
        // Check if error is about existing email
        if (error.message.includes('User already registered') || error.message.includes('already registered')) {
          toast({
            title: 'Account Already Exists',
            description: 'This email is already registered. Please sign in to add this role to your account.',
            variant: 'destructive'
          });
        } else {
          toast({
            title: 'Sign Up Failed',
            description: error.message,
            variant: 'destructive'
          });
        }
        return;
      }

      setProfileData(prev => ({ ...prev, full_name: signupData.fullName }));
      setStep('profile-creation');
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

  const handleProfileCreation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;

    setLoading(true);

    try {
      let profilePayload: any = {
        full_name: profileData.full_name,
        bio: profileData.bio,
        tagline: profileData.tagline
      };

      // Add role-specific fields
      if (selectedRole === 'founder') {
        profilePayload = {
          ...profilePayload,
          company_name: profileData.company_name,
          industry: profileData.industry
        };
      } else if (selectedRole === 'cofounder') {
        profilePayload = {
          ...profilePayload,
          skills: profileData.skills ? profileData.skills.split(',').map(s => s.trim()) : [],
          industry_interest: profileData.industry_interest
        };
      } else if (selectedRole === 'investor') {
        profilePayload = {
          ...profilePayload,
          company_name: profileData.company_name,
          investment_range: profileData.investment_range,
          sectors_of_interest: profileData.sectors_of_interest ? profileData.sectors_of_interest.split(',').map(s => s.trim()) : []
        };
      }

      const { error } = await createProfile(selectedRole, profilePayload);
      
      if (error) {
        toast({
          title: 'Profile Creation Failed',
          description: error.message,
          variant: 'destructive'
        });
        return;
      }

      // Store the selected role in localStorage
      localStorage.setItem('selectedRole', selectedRole);
      
      // Navigate to the appropriate dashboard
      navigate(roleConfig[selectedRole].route);
      onClose();
      
      toast({
        title: 'Welcome!',
        description: `Your ${roleConfig[selectedRole].title} profile has been created successfully!`,
      });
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

  const resetModal = () => {
    setStep('role-selection');
    setSelectedRole(null);
    setSignupData({ email: '', password: '', fullName: '' });
    setProfileData({
      full_name: '',
      bio: '',
      company_name: '',
      tagline: '',
      industry: '',
      skills: '',
      industry_interest: '',
      investment_range: '',
      sectors_of_interest: ''
    });
    setLoading(false);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  if (step === 'role-selection') {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Choose Your Role</DialogTitle>
            <DialogDescription>
              Select the role that best describes you to get started
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(Object.keys(roleConfig) as UserRole[]).map((role) => {
              const config = roleConfig[role];
              const Icon = config.icon;
              
              return (
                <Card 
                  key={role} 
                  className="cursor-pointer transition-all hover:shadow-lg hover:border-primary"
                  onClick={() => handleRoleSelect(role)}
                >
                  <CardHeader className="text-center">
                    <div className={`w-12 h-12 rounded-full ${config.color} flex items-center justify-center mx-auto mb-2`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle>{config.title}</CardTitle>
                    <CardDescription>{config.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Button variant="outline" className="w-full">
                      Choose {config.title}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (step === 'signup') {
    const config = selectedRole ? roleConfig[selectedRole] : null;
    
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setStep('role-selection')}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <DialogTitle>Sign Up as {config?.title}</DialogTitle>
                <DialogDescription>
                  Create your account to continue
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={handleSignUp} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={signupData.fullName}
                onChange={(e) => setSignupData(prev => ({ ...prev, fullName: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={signupData.email}
                onChange={(e) => setSignupData(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={signupData.password}
                onChange={(e) => setSignupData(prev => ({ ...prev, password: e.target.value }))}
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    );
  }

  if (step === 'profile-creation') {
    const config = selectedRole ? roleConfig[selectedRole] : null;
    
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Complete Your {config?.title} Profile</DialogTitle>
            <DialogDescription>
              Tell us more about yourself to get started
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleProfileCreation} className="space-y-4">
            <div>
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={profileData.full_name}
                onChange={(e) => setProfileData(prev => ({ ...prev, full_name: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="tagline">Tagline</Label>
              <Input
                id="tagline"
                placeholder="Brief description of what you do"
                value={profileData.tagline}
                onChange={(e) => setProfileData(prev => ({ ...prev, tagline: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                placeholder="Tell us about yourself..."
                value={profileData.bio}
                onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
              />
            </div>
            
            {/* Role-specific fields */}
            {selectedRole === 'founder' && (
              <>
                <div>
                  <Label htmlFor="company_name">Company Name</Label>
                  <Input
                    id="company_name"
                    value={profileData.company_name}
                    onChange={(e) => setProfileData(prev => ({ ...prev, company_name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="industry">Industry</Label>
                  <Input
                    id="industry"
                    value={profileData.industry}
                    onChange={(e) => setProfileData(prev => ({ ...prev, industry: e.target.value }))}
                  />
                </div>
              </>
            )}
            
            {selectedRole === 'cofounder' && (
              <>
                <div>
                  <Label htmlFor="skills">Skills (comma-separated)</Label>
                  <Input
                    id="skills"
                    placeholder="e.g. JavaScript, Marketing, Design"
                    value={profileData.skills}
                    onChange={(e) => setProfileData(prev => ({ ...prev, skills: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="industry_interest">Industry Interest</Label>
                  <Input
                    id="industry_interest"
                    value={profileData.industry_interest}
                    onChange={(e) => setProfileData(prev => ({ ...prev, industry_interest: e.target.value }))}
                  />
                </div>
              </>
            )}
            
            {selectedRole === 'investor' && (
              <>
                <div>
                  <Label htmlFor="company_name">Company/Fund Name</Label>
                  <Input
                    id="company_name"
                    value={profileData.company_name}
                    onChange={(e) => setProfileData(prev => ({ ...prev, company_name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="investment_range">Investment Range</Label>
                  <Input
                    id="investment_range"
                    placeholder="e.g. $10K - $100K"
                    value={profileData.investment_range}
                    onChange={(e) => setProfileData(prev => ({ ...prev, investment_range: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="sectors_of_interest">Sectors of Interest (comma-separated)</Label>
                  <Input
                    id="sectors_of_interest"
                    placeholder="e.g. FinTech, HealthTech, AI"
                    value={profileData.sectors_of_interest}
                    onChange={(e) => setProfileData(prev => ({ ...prev, sectors_of_interest: e.target.value }))}
                  />
                </div>
              </>
            )}
            
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Creating Profile...' : 'Complete Profile'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    );
  }

  return null;
};