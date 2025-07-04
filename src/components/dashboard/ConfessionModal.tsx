
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface ConfessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfessionSubmitted: () => void;
}

export const ConfessionModal: React.FC<ConfessionModalProps> = ({
  open,
  onOpenChange,
  onConfessionSubmitted
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "You must be logged in to share a confession.",
        variant: "destructive",
      });
      return;
    }

    if (!message.trim()) {
      toast({
        title: "Empty confession",
        description: "Please write something before sharing your confession.",
        variant: "destructive",
      });
      return;
    }

    if (message.length > 300) {
      toast({
        title: "Message too long",
        description: "Your confession must be 300 characters or less.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('venture_confessions')
        .insert({
          user_id: user.id,
          message: message.trim()
        });

      if (error) {
        console.error('Error submitting confession:', error);
        toast({
          title: "Error",
          description: "Failed to share your confession. Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Confession shared! ✨",
        description: "Your heartfelt thought has been shared with the community.",
      });

      setMessage('');
      onOpenChange(false);
      onConfessionSubmitted();
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">
            Share Your Venture Confession ✨
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Textarea
              placeholder="Share a heartfelt thought about your venture journey..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[120px] resize-none"
              maxLength={300}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-sm text-gray-500">
                Share your honest venture reflection
              </span>
              <span className={`text-sm ${message.length > 280 ? 'text-red-500' : 'text-gray-400'}`}>
                {message.length}/300
              </span>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !message.trim()}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              {isSubmitting ? 'Sharing...' : 'Share Confession ✨'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
