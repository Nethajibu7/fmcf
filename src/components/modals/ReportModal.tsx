import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { AnimatedTextarea } from '@/components/ui/animated-input';

interface ReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  messageId: string;
  messageContent: string;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  open,
  onOpenChange,
  messageId,
  messageContent,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reportReason, setReportReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to report messages.",
        variant: "destructive",
      });
      return;
    }

    if (!reportReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for reporting this message.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // For now, we'll send this as a notification to administrators
      // In a real app, you'd have a dedicated reports table
      const { error } = await supabase
        .from('notifications')
        .insert({
          user_id: 'admin', // This would be replaced with actual admin user ID
          type: 'report',
          title: 'Content Report',
          message: `Report from ${user.email}: ${reportReason}`,
          related_user_id: user.id
        });

      if (error) {
        console.error('Error submitting report:', error);
        toast({
          title: "Error",
          description: "Failed to submit report. Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Report Submitted",
        description: "Your report has been sent to the administrators for review.",
      });

      setReportReason('');
      onOpenChange(false);
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-center">
            Report Message
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600 line-clamp-3">
              "{messageContent}"
            </p>
          </div>
          
          <AnimatedTextarea
            label="Why are you reporting this message?"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Please describe why this message violates our community guidelines..."
            className="min-h-[120px]"
          />
          
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !reportReason.trim()}
              className="flex-1 bg-red-500 hover:bg-red-600"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Report'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};