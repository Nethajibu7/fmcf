import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface InvestorConfessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfessionSubmitted: () => void;
}

export const InvestorConfessionModal: React.FC<InvestorConfessionModalProps> = ({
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

    if (message.length > 600) {
      toast({
        title: "Message too long",
        description: "Your confession must be 600 characters or less.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('investor_confessions')
        .insert({
          user_id: user.id,
          message: message.trim()
        });

      if (error) {
        console.error('Error submitting investor confession:', error);
        toast({
          title: "Error",
          description: "Failed to share your confession. Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Investment confession shared! 💡",
        description: "Your investor insights have been shared with the community.",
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

  const getCharacterCountColor = () => {
    if (message.length > 600) return 'text-red-500';
    if (message.length > 580) return 'text-amber-500';
    return 'text-gray-400';
  };

  const getCharacterCountMessage = () => {
    const remaining = 600 - message.length;
    if (remaining < 0) return `${Math.abs(remaining)} characters over limit`;
    if (remaining <= 20) return `${remaining} characters left`;
    return `${message.length}/600`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[45rem]">
        <DialogHeader>
          <DialogTitle className="text-[35px] leading-[100%] font-semibold text-gray-900">
            Investment Confession
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Textarea
              placeholder="Share your honest investment thoughts, learnings, or market insights....."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[300px] resize-none border border-[#4B5563]"
              maxLength={650} // Allow slight overflow for better UX
            />
            <div className="flex justify-end items-center mt-2">
              <span className={`text-lg font-medium ${getCharacterCountColor()}`}>
                {getCharacterCountMessage()}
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
              disabled={isSubmitting || !message.trim() || message.length > 600}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              {isSubmitting ? 'Sharing...' : 'Share Investment Confession'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};