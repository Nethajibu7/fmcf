import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Question {
  id: string;
  question_text: string;
  question_type: 'text' | 'textarea' | 'dropdown' | 'checkbox_single';
  options?: { value: string; label: string }[] | null;
  is_required: boolean;
  question_category: string;
}

interface QuestionnaireResponse {
  question_id: string;
  response: string;
}

interface UniversalQuestionnaireFormProps {
  questions: Question[];
  role: string;
  onSubmit: (responses: QuestionnaireResponse[]) => Promise<void>;
  isLoading?: boolean;
  existingResponses?: QuestionnaireResponse[];
}

export const UniversalQuestionnaireForm: React.FC<UniversalQuestionnaireFormProps> = ({
  questions,
  role,
  onSubmit,
  isLoading = false,
  existingResponses = []
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>(() => {
    // Initialize with existing responses
    const initial: Record<string, string> = {};
    existingResponses.forEach(response => {
      initial[response.question_id] = response.response;
    });
    return initial;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  const getRoleTitle = () => {
    switch (role) {
      case 'founder': return 'Founder';
      case 'cofounder': return 'Co-Founder';
      case 'investor': return 'Investor';
      default: return 'Professional';
    }
  };

  const getRoleColor = () => {
    switch (role) {
      case 'founder': return 'from-blue-500 to-indigo-600';
      case 'cofounder': return 'from-purple-500 to-pink-600';
      case 'investor': return 'from-emerald-500 to-teal-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const handleResponseChange = (questionId: string, value: string) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));
    
    // Clear error for this question
    if (errors[questionId]) {
      setErrors(prev => ({
        ...prev,
        [questionId]: ''
      }));
    }
  };

  const validateCurrentQuestion = () => {
    if (!currentQuestion) return true;
    
    const response = responses[currentQuestion.id];
    const isEmpty = !response || response.trim() === '';
    
    if (currentQuestion.is_required && isEmpty) {
      setErrors(prev => ({
        ...prev,
        [currentQuestion.id]: 'This question is required'
      }));
      return false;
    }
    
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentQuestion()) return;
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    // Validate all required questions
    let hasErrors = false;
    const newErrors: Record<string, string> = {};
    
    questions.forEach(question => {
      const response = responses[question.id];
      const isEmpty = !response || response.trim() === '';
      
      if (question.is_required && isEmpty) {
        newErrors[question.id] = 'This question is required';
        hasErrors = true;
      }
    });
    
    if (hasErrors) {
      setErrors(newErrors);
      // Navigate to first error
      const firstErrorIndex = questions.findIndex(q => newErrors[q.id]);
      if (firstErrorIndex !== -1) {
        setCurrentQuestionIndex(firstErrorIndex);
      }
      return;
    }

    // Convert responses to the expected format
    const formattedResponses: QuestionnaireResponse[] = questions.map(question => ({
      question_id: question.id,
      response: responses[question.id] || ''
    }));

    await onSubmit(formattedResponses);
  };

  const renderQuestionInput = () => {
    if (!currentQuestion) return null;

    const error = errors[currentQuestion.id];
    const value = responses[currentQuestion.id] || '';

    switch (currentQuestion.question_type) {
      case 'text':
        return (
          <div className="space-y-2">
            <Input
              value={value}
              onChange={(e) => handleResponseChange(currentQuestion.id, e.target.value)}
              placeholder="Enter your response..."
              className={cn(
                "text-lg p-4 border-2 rounded-xl transition-all duration-200",
                error ? "border-destructive" : "border-muted focus:border-primary"
              )}
            />
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
        );

      case 'textarea':
        return (
          <div className="space-y-2">
            <Textarea
              value={value}
              onChange={(e) => handleResponseChange(currentQuestion.id, e.target.value)}
              placeholder="Share your thoughts..."
              rows={4}
              className={cn(
                "text-lg p-4 border-2 rounded-xl transition-all duration-200 resize-none",
                error ? "border-destructive" : "border-muted focus:border-primary"
              )}
            />
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
        );

      case 'dropdown':
        const options = currentQuestion.options as { value: string; label: string }[] || [];
        return (
          <div className="space-y-2">
            <Select
              value={value}
              onValueChange={(selectedValue) => handleResponseChange(currentQuestion.id, selectedValue)}
            >
              <SelectTrigger className={cn(
                "text-lg p-4 border-2 rounded-xl transition-all duration-200",
                error ? "border-destructive" : "border-muted focus:border-primary"
              )}>
                <SelectValue placeholder="Select an option..." />
              </SelectTrigger>
              <SelectContent>
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
        );

      case 'checkbox_single':
        const checkboxOptions = currentQuestion.options as { value: string; label: string }[] || [];
        return (
          <div className="space-y-3">
            {checkboxOptions.map((option) => (
              <div key={option.value} className="flex items-center space-x-3">
                <Checkbox
                  id={`${currentQuestion.id}-${option.value}`}
                  checked={value === option.value}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      handleResponseChange(currentQuestion.id, option.value);
                    }
                  }}
                  className="scale-125"
                />
                <Label 
                  htmlFor={`${currentQuestion.id}-${option.value}`}
                  className="text-lg cursor-pointer"
                >
                  {option.label}
                </Label>
              </div>
            ))}
            {error && <p className="text-destructive text-sm mt-2">{error}</p>}
          </div>
        );

      default:
        return null;
    }
  };

  if (!currentQuestion) {
    return <div>No questions available</div>;
  }

  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${getRoleColor()} text-white mb-4`}>
            <Sparkles className="h-4 w-4" />
            <span className="font-medium">{getRoleTitle()} Journey</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Tell Us About Yourself
          </h1>
          <p className="text-muted-foreground text-lg">
            Question {currentQuestionIndex + 1} of {questions.length}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="max-w-2xl mx-auto shadow-lg border-0 bg-card/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-6">
            <div className="text-sm font-medium text-primary mb-2">
              {currentQuestion.question_category}
            </div>
            <CardTitle className="text-2xl leading-relaxed">
              {currentQuestion.question_text}
            </CardTitle>
            {currentQuestion.is_required && (
              <CardDescription>
                <span className="text-destructive">*</span> This question is required
              </CardDescription>
            )}
          </CardHeader>
          
          <CardContent className="space-y-6">
            {renderQuestionInput()}
            
            {/* Navigation */}
            <div className="flex justify-between items-center pt-6">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentQuestionIndex === 0}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </Button>
              
              {isLastQuestion ? (
                <Button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className={`flex items-center gap-2 bg-gradient-to-r ${getRoleColor()} hover:opacity-90 text-white`}
                >
                  {isLoading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Complete Journey
                      <Sparkles className="h-4 w-4" />
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  className={`flex items-center gap-2 bg-gradient-to-r ${getRoleColor()} hover:opacity-90 text-white`}
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};