import React from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

interface SimpleQuestionCardProps {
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
}

export const SimpleQuestionCard: React.FC<SimpleQuestionCardProps> = ({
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
}) => {
  const progressPercentage = (currentStep / totalSteps) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Simple Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-muted-foreground">
            Step {currentStep} of {totalSteps}
          </span>
          <span className="text-sm text-muted-foreground">
            {Math.round(progressPercentage)}% complete
          </span>
        </div>
        <Progress 
          value={progressPercentage} 
          className="h-2"
        />
      </div>

      {/* Clean Card Design */}
      <div className="bg-card rounded-lg border p-8 shadow-sm">
        {/* Question Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            {title}
          </h2>
          {description && (
            <p className="text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        {/* Question Content */}
        <div className="mb-8">
          {children}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center pt-6 border-t">
          <Button
            variant="outline"
            onClick={onPrev}
            disabled={currentStep === 1}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>

          {isLastStep ? (
            <Button
              onClick={onSubmit}
              disabled={!canProceed || isSubmitting}
              className="flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
                  Submitting...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Complete
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={onNext}
              disabled={!canProceed}
              className="flex items-center gap-2  bg-[#3467F1]"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};