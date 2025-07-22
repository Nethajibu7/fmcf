import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';

export interface Question {
  id: string;
  question_text: string;
  question_type: string;
  question_category: string;
  options: any;
  is_required: boolean;
  order_sequence: number;
}

interface DynamicQuestionRendererProps {
  question: Question;
  value: any;
  onChange: (value: any) => void;
  isAnimated?: boolean;
}

export const DynamicQuestionRenderer: React.FC<DynamicQuestionRendererProps> = ({
  question,
  value,
  onChange,
  isAnimated = true
}) => {
  const getCategoryColor = (category: string) => {
    const colors = {
      vision: 'bg-purple-100 text-purple-800',
      team: 'bg-blue-100 text-blue-800',
      skills: 'bg-emerald-100 text-emerald-800',
      collaboration: 'bg-cyan-100 text-cyan-800',
      personal: 'bg-orange-100 text-orange-800',
      investment_focus: 'bg-indigo-100 text-indigo-800',
      portfolio: 'bg-pink-100 text-pink-800',
      default: 'bg-gray-100 text-gray-800'
    };
    return colors[category as keyof typeof colors] || colors.default;
  };

  const renderInput = () => {
    switch (question.question_type) {
      case 'text':
        return (
          <Input
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Type your answer here..."
            className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-0 transition-all duration-300"
          />
        );

      case 'textarea':
        return (
          <Textarea
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Share your thoughts in detail..."
            rows={6}
            className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-0 transition-all duration-300 resize-none"
          />
        );

      case 'multiple_choice':
        const options = question.options?.options || [];
        return (
          <div className="grid sm:grid-cols-2 gap-3">
            {options.map((option: string, index: number) => (
              <Card
                key={index}
                className={`cursor-pointer transition-all duration-300 hover:shadow-md ${
                  value === option 
                    ? 'border-purple-500 bg-purple-50 shadow-md' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => onChange(option)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <span className="text-sm font-medium">{option}</span>
                  {value === option && (
                    <div className="w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        );

      case 'checkbox_single':
        const checkboxOptions = question.options?.options || [];
        return (
          <div className="space-y-3">
            {checkboxOptions.map((option: string, index: number) => (
              <Card
                key={index}
                className={`cursor-pointer transition-all duration-300 hover:shadow-md ${
                  value === option 
                    ? 'border-purple-500 bg-purple-50 shadow-md' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => onChange(value === option ? '' : option)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <span className="text-sm font-medium">{option}</span>
                  <div className={`w-5 h-5 border-2 rounded ${
                    value === option 
                      ? 'bg-purple-500 border-purple-500' 
                      : 'border-gray-300'
                  } flex items-center justify-center`}>
                    {value === option && <Check className="w-3 h-3 text-white" />}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        );

      default:
        return (
          <Input
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Type your answer here..."
            className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-0 transition-all duration-300"
          />
        );
    }
  };

  return (
    <div className={`space-y-6 ${isAnimated ? 'animate-fade-in' : ''}`}>
      {/* Category Badge */}
      <div className="flex justify-center">
        <Badge className={`text-xs px-3 py-1 rounded-full ${getCategoryColor(question.question_category)}`}>
          {question.question_category.replace('_', ' ').toUpperCase()}
        </Badge>
      </div>

      {/* Question */}
      <div className="text-center space-y-4">
        <Label className="text-xl sm:text-2xl font-semibold text-gray-900 leading-relaxed block">
          {question.question_text}
          {question.is_required && <span className="text-red-500 ml-1">*</span>}
        </Label>
      </div>

      {/* Answer Input */}
      <div className="max-w-2xl mx-auto">
        {renderInput()}
      </div>

      {/* Character Count for Text Areas */}
      {question.question_type === 'textarea' && value && (
        <div className="text-center">
          <p className="text-sm text-gray-500">{(value || '').length} characters</p>
        </div>
      )}
    </div>
  );
};