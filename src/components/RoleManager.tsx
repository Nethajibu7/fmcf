import React, { useState, useEffect } from 'react';
import { UserRole, useMultiRoleProfiles } from '@/hooks/useMultiRoleProfiles';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Users, Building, TrendingUp, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const roleConfig = {
  founder: {
    title: 'Founder',
    description: 'Start and lead ventures',
    icon: Building,
    color: 'bg-blue-500'
  },
  cofounder: {
    title: 'Co-Founder',
    description: 'Partner with other founders',
    icon: Users,
    color: 'bg-green-500'
  },
  investor: {
    title: 'Investor',
    description: 'Invest in promising ventures',
    icon: TrendingUp,
    color: 'bg-purple-500'
  }
};

interface AddRoleModalProps {
  role: UserRole;
  onAdd: (role: UserRole, data: any) => Promise<{ error: any }>;
  trigger: React.ReactNode;
}

const AddRoleModal: React.FC<AddRoleModalProps> = ({ role, onAdd, trigger }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    company_name: '',
    tagline: '',
    bio: ''
  });
  const { toast } = useToast();

  // Check for pending role from localStorage
  useEffect(() => {
    const pendingRole = localStorage.getItem('pendingRole');
    if (pendingRole === role) {
      setOpen(true);
      localStorage.removeItem('pendingRole');
    }
  }, [role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await onAdd(role, formData);

    if (error) {
      toast({
        title: 'Error',
        description: error.message || `Failed to add ${role} role`,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: `Successfully added ${role} role!`
      });
      setOpen(false);
      setFormData({
        full_name: '',
        email: '',
        company_name: '',
        tagline: '',
        bio: ''
      });
    }

    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add {roleConfig[role].title} Role</DialogTitle>
          <DialogDescription>
            Complete your profile for the {roleConfig[role].title} role.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="full_name">Full Name</Label>
            <Input
              id="full_name"
              value={formData.full_name}
              onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              required
            />
          </div>
          <div>
            <Label htmlFor="company_name">Company Name</Label>
            <Input
              id="company_name"
              value={formData.company_name}
              onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="tagline">Tagline</Label>
            <Input
              id="tagline"
              value={formData.tagline}
              onChange={(e) => setFormData(prev => ({ ...prev, tagline: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Input
              id="bio"
              value={formData.bio}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Adding...' : `Add ${roleConfig[role].title} Role`}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export const RoleManager: React.FC = () => {
  const { profiles, createProfile, hasProfile } = useMultiRoleProfiles();
  const navigate = useNavigate();
  const [currentRole, setCurrentRole] = useState<UserRole | null>(
    () => localStorage.getItem('selectedRole') as UserRole || null
  );

  // Get available user roles (ones that have profiles)
  const userRoles = Object.keys(roleConfig).filter(
    role => hasProfile(role as UserRole)
  ) as UserRole[];

  const availableRoles = Object.keys(roleConfig).filter(
    role => !hasProfile(role as UserRole)
  ) as UserRole[];

  const switchRole = (role: UserRole) => {
    setCurrentRole(role);
    localStorage.setItem('selectedRole', role);
    
    // Navigate to appropriate dashboard
    const routes = {
      founder: '/founder-dashboard',
      cofounder: '/cofounder-dashboard', 
      investor: '/investor-dashboard'
    };
    navigate(routes[role]);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Role Management</CardTitle>
        <CardDescription>
          Manage your roles and switch between different perspectives
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Role Selection */}
        {userRoles.length > 0 && (
          <div>
            <Label htmlFor="current-role">Current Role</Label>
            <Select value={currentRole || ''} onValueChange={(value) => switchRole(value as UserRole)}>
              <SelectTrigger id="current-role">
                <SelectValue placeholder="Select your current role" />
              </SelectTrigger>
              <SelectContent>
                {userRoles.map((role) => {
                  const config = roleConfig[role];
                  const Icon = config.icon;
                  return (
                    <SelectItem key={role} value={role}>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {config.title}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Current Roles */}
        <div>
          <Label>Your Roles</Label>
          <div className="flex flex-wrap gap-2 mt-2">
            {userRoles.length > 0 ? (
              userRoles.map((role) => {
                const config = roleConfig[role];
                return (
                  <Badge 
                    key={role} 
                    variant={role === currentRole ? "default" : "secondary"}
                    className="flex items-center gap-2"
                  >
                    <config.icon className="h-3 w-3" />
                    {config.title}
                  </Badge>
                );
              })
            ) : (
              <p className="text-muted-foreground text-sm">No roles added yet</p>
            )}
          </div>
        </div>

        {/* Add New Roles */}
        {availableRoles.length > 0 && (
          <div>
            <Label>Available Roles</Label>
            <div className="grid grid-cols-1 gap-3 mt-2">
              {availableRoles.map((role) => {
                const config = roleConfig[role];
                const Icon = config.icon;
                return (
                  <AddRoleModal
                    key={role}
                    role={role}
                    onAdd={createProfile}
                    trigger={
                      <Button variant="outline" className="justify-start">
                        <Plus className="h-4 w-4 mr-2" />
                        <Icon className="h-4 w-4 mr-2" />
                        Add {config.title} Role
                      </Button>
                    }
                  />
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};