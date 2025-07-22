import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
  onChange
}) => {
  const renderInput = () => {
    switch (question.question_type) {
      case 'text':
        return (
          <Input
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Type your answer here..."
            className="w-full p-4 text-base border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-purple-300 focus:ring-purple-100 transition-all duration-200 placeholder:text-slate-400"
          />
        );

      case 'textarea':
        return (
          <Textarea
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Share your thoughts..."
            rows={4}
            className="w-full p-4 text-base border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-purple-300 focus:ring-purple-100 transition-all duration-200 resize-none placeholder:text-slate-400"
          />
        );

      case 'select':
        const selectOptions = question.options?.options || [];
        return (
          <Select value={value || ''} onValueChange={onChange}>
            <SelectTrigger className="w-full p-4 text-base border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-purple-300 focus:ring-purple-100 transition-all duration-200">
              <SelectValue placeholder="Choose an option..." />
            </SelectTrigger>
            <SelectContent className="rounded-xl border border-slate-200 bg-white shadow-lg">
              {selectOptions.map((option: string, index: number) => (
                <SelectItem 
                  key={index} 
                  value={option}
                  className="p-3 text-base hover:bg-slate-50 focus:bg-purple-50 cursor-pointer"
                >
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'multiple_choice':
        const mcOptions = question.options?.options || [];
        return (
          <div className="space-y-3">
            {mcOptions.map((option: string, index: number) => (
              <div
                key={index}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-sm ${
                  value === option 
                    ? 'border-purple-300 bg-purple-50 shadow-sm' 
                    : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                }`}
                onClick={() => onChange(option)}
              >
                <div className="flex items-center justify-between">
                  <span className="text-base text-slate-700">{option}</span>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    value === option 
                      ? 'border-purple-500 bg-purple-500' 
                      : 'border-slate-300'
                  }`}>
                    {value === option && <Check className="w-3 h-3 text-white" />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'checkbox_multiple':
        const checkboxOptions = question.options?.options || [];
        const selectedValues = Array.isArray(value) ? value : [];
        
        return (
          <div className="space-y-3">
            {checkboxOptions.map((option: string, index: number) => {
              const isSelected = selectedValues.includes(option);
              return (
                <div
                  key={index}
                  className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-sm ${
                    isSelected
                      ? 'border-purple-300 bg-purple-50 shadow-sm' 
                      : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                  }`}
                  onClick={() => {
                    const newValues = isSelected 
                      ? selectedValues.filter((v: string) => v !== option)
                      : [...selectedValues, option];
                    onChange(newValues);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base text-slate-700">{option}</span>
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      isSelected
                        ? 'border-purple-500 bg-purple-500' 
                        : 'border-slate-300'
                    }`}>
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );

      default:
        return (
          <Input
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Type your answer here..."
            className="w-full p-4 text-base border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-purple-300 focus:ring-purple-100 transition-all duration-200 placeholder:text-slate-400"
          />
        );
    }
  };

  return (
    <div className="w-full">
      {renderInput()}
    </div>
  );
};