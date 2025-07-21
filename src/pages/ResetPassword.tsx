import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog } from '@/components/ui/dialog';
import { ResetPasswordModal } from '@/components/auth/ResetPasswordModal';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const ResetPassword: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const handleAuthStateChange = () => {
      // Check for hash fragments that contain reset token
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');
      const type = hashParams.get('type');

      if (type === 'recovery' && accessToken && refreshToken) {
        // Set the session with the tokens from the URL
        supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        }).then(({ error }) => {
          if (error) {
            toast({
              title: "Error",
              description: "Invalid or expired reset link.",
              variant: "destructive",
            });
            navigate('/');
          } else {
            setIsModalOpen(true);
          }
        });
      } else {
        // No valid reset parameters, redirect to home
        navigate('/');
      }
    };

    handleAuthStateChange();
  }, [navigate, toast]);

  const handleClose = () => {
    setIsModalOpen(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <ResetPasswordModal onClose={handleClose} />
      </Dialog>
    </div>
  );
};

export default ResetPassword;