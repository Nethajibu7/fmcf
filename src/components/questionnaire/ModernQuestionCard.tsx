import React from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, Send } from 'lucide-react';

interface ModernQuestionCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  currentStep: number;
  totalSteps: number;
  onNext?: () => void;
  onPrev?: () => void;
  onSubmit?: () => void;
  isLastStep?: boolean;
  canProceed?: boolean;
  isSubmitting?: boolean;
  className?: string;
}

export const ModernQuestionCard: React.FC<ModernQuestionCardProps> = ({
  title,
  description,
  children,
  currentStep,
  totalSteps,
  onNext,
  onPrev,
  onSubmit,
  isLastStep = false,
  canProceed = false,
  isSubmitting = false,
  className = "",
}) => {
  const progressPercentage = (currentStep / totalSteps) * 100;

  return (
    <div className={`max-w-2xl mx-auto ${className}`}>
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-muted-foreground">
            Question {currentStep} of {totalSteps}
          </span>
          <span className="text-sm text-muted-foreground">
            {Math.round(progressPercentage)}% complete
          </span>
        </div>
        <Progress 
          value={progressPercentage} 
          className="h-2 bg-muted rounded-full overflow-hidden"
        />
      </div>

      {/* Question Card */}
      <div className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border/50 shadow-lg shadow-primary/5 p-8 animate-fade-in">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2 leading-tight">
            {title}
          </h2>
          {description && (
            <p className="text-muted-foreground text-base leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Content */}
        <div className="mb-8">
          {children}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center pt-6 border-t border-border/30">
          <Button
            variant="ghost"
            onClick={onPrev}
            disabled={currentStep === 1}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground disabled:opacity-30 h-11 px-4"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          {isLastStep ? (
            <Button
              onClick={onSubmit}
              disabled={!canProceed || isSubmitting}
              className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-semibold h-11 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.02] disabled:hover:scale-100"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Complete
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={onNext}
              disabled={!canProceed}
              className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-semibold h-11 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.02] disabled:hover:scale-100 flex items-center gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};