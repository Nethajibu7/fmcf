import React, { useState, useEffect } from 'react';
import { Building, Users, TrendingUp } from 'lucide-react';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';

// 🔐 Mock Auth Context
const useAuth = () => {
  const [user] = useState<any>({
    email: 'john@example.com',
    user_metadata: {
      full_name: 'John Doe',
      avatar_url: '',
      roles: ['founder', 'investor'],
    },
  });

  return {
    user,
    signIn: async (email: string, password: string) => {
      if (email === 'john@example.com' && password === 'password') {
        return { error: null };
      } else {
        return { error: { message: 'Invalid credentials' } };
      }
    },
    signInWithGoogle: async () => ({ error: null }),
    signInWithLinkedIn: async () => ({ error: null }),
  };
};

// 🔁 Role Management Hook
type UserRole = 'founder' | 'cofounder' | 'investor';

const useMultiRoleAuth = () => {
  const { user } = useAuth();
  const roles: UserRole[] = user?.user_metadata?.roles || [];
  const [currentRole, setCurrentRole] = useState<UserRole>(roles[0]);

  useEffect(() => {
    if (roles.length > 0 && !currentRole) {
      setCurrentRole(roles[0]);
    }
  }, [roles]);

  const switchRole = (role: UserRole) => setCurrentRole(role);

  return { userRoles: roles, currentRole, switchRole };
};

// 🔔 Toast Hook
const useToast = () => {
  return {
    toast: ({ title, description, variant = 'default' }: any) =>
      alert(`${variant.toUpperCase()}: ${title}\n${description}`),
  };
};

// 🧩 SignInModal Component
interface SignInModalProps {
  onClose: () => void;
  onSwitchToSignUp: () => void;
  onSwitchToForgotPassword: () => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({
  onClose,
  onSwitchToSignUp,
  onSwitchToForgotPassword,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const { signIn, signInWithGoogle, signInWithLinkedIn, user } = useAuth();
  const { toast } = useToast();
  const { userRoles, currentRole, switchRole } = useMultiRoleAuth();
  const navigate = useNavigate();

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        title: 'Missing Information',
        description: 'Please enter both email and password.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    const result = await signIn(email, password);
    if (result.error) {
      toast({
        title: 'Sign-in Failed',
        description: result.error.message,
        variant: 'destructive',
      });
    } else {
      toast({ title: 'Success', description: 'Signed in successfully' });
      onClose();
    }
    setLoading(false);
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'founder': return <Building className="w-4 h-4" />;
      case 'cofounder': return <Users className="w-4 h-4" />;
      case 'investor': return <TrendingUp className="w-4 h-4" />;
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'founder': return 'Founder';
      case 'cofounder': return 'Co-Founder';
      case 'investor': return 'Investor';
    }
  };

  const getRoleDashboardPath = (role: UserRole) => {
    switch (role) {
      case 'founder': return '/founder/dashboard';
      case 'cofounder': return '/cofounder/dashboard';
      case 'investor': return '/investor/dashboard';
    }
  };

  const handleRoleSwitch = (role: UserRole) => {
    switchRole(role);
    navigate(getRoleDashboardPath(role));
    onClose();
  };

  return (
    <DialogContent className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden">
      <div className="p-8">
        <DialogHeader className="text-center mb-8">
          <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">Sign in</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mb-6">
          <Button onClick={signInWithGoogle} variant="outline" className="w-full">
            Continue with Google
          </Button>
          <Button onClick={signInWithLinkedIn} variant="outline" className="w-full">
            Connect with LinkedIn
          </Button>
        </div>

        {/* Switch Account Section */}
        {user && userRoles.length > 1 && (
          <div className="p-4 border rounded-lg mb-6 bg-gray-50">
            <div className="flex items-center space-x-3 mb-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={user?.user_metadata?.avatar_url} />
                <AvatarFallback>
                  {(user?.user_metadata?.full_name || user?.email || 'U')
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm font-medium">{user?.user_metadata?.full_name || user?.email}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-500 mb-2">Switch Account</p>
              {userRoles.map((role) => (
                <Button
                  key={role}
                  variant={currentRole === role ? 'default' : 'outline'}
                  className="w-full justify-start h-auto p-3"
                  onClick={() => handleRoleSwitch(role)}
                >
                  <div className="flex items-center space-x-3 w-full">
                    {getRoleIcon(role)}
                    <span className="flex-1 text-left">{getRoleLabel(role)}</span>
                    {currentRole === role && (
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    )}
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Email/Password Login */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-gray-500 font-medium">or sign in with email</span>
          </div>
        </div>

        <form onSubmit={handleEmailSignIn} className="space-y-5">
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            required
          />
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
          />
          <Button type="submit" disabled={loading} className="w-full h-12">
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>

        {/* Remember/Forgot */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="rememberMe"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked as boolean)}
            />
            <Label htmlFor="rememberMe" className="text-sm text-gray-600">Remember me</Label>
          </div>
          <button onClick={onSwitchToForgotPassword} className="text-sm text-blue-600 hover:underline">
            Forgot password?
          </button>
        </div>

        {/* Sign Up */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            New to FMCF?{' '}
            <button onClick={onSwitchToSignUp} className="text-blue-600 hover:underline font-medium">
              Create an account
            </button>
          </p>
        </div>
      </div>
    </DialogContent>
  );
};
