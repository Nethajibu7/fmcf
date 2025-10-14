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
import { z } from 'zod';
import DOMPurify from 'dompurify';

const reportSchema = z.object({
  reason: z.string()
    .trim()
    .min(10, 'Please provide at least 10 characters explaining why you are reporting')
    .max(500, 'Report reason must be 500 characters or less')
    .refine(val => !/<script|javascript:|on\w+=/i.test(val), 'Invalid content detected')
});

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

    setIsSubmitting(true);

    try {
      // Validate input
      const validated = reportSchema.parse({ reason: reportReason });
      
      // Sanitize the reason
      const sanitizedReason = DOMPurify.sanitize(validated.reason, {
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: []
      });

      // Use the reports table instead of notifications
      const { error } = await supabase
        .from('reports')
        .insert({
          reporter_id: user.id,
          reported_message_id: messageId,
          reason: sanitizedReason,
          message_content: messageContent,
          status: 'pending'
        });

      if (error) {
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
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0]?.message || "Invalid input",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "An unexpected error occurred. Please try again.",
          variant: "destructive",
        });
      }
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
          <AnimatedTextarea
            label="Why are you reporting this message?"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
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