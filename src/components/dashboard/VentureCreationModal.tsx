
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface VentureCreationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVentureCreated?: (ventureData?: any) => void;
}

interface VentureFormData {
  venture_name: string;
  Tagline_Oneliner: string;
  industry: string;
  business_model: string[];
  target_market: string;
  funding_stage: string;
  team_size: number | null;
  location: string;
  revenue_model: string;
  competitive_advantage: string;
  growth_strategy: string;
}

export const VentureCreationModal: React.FC<VentureCreationModalProps> = ({
  open,
  onOpenChange,
  onVentureCreated,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState<VentureFormData>({
    venture_name: '',
    Tagline_Oneliner: '',
    industry: '',
    business_model: [],
    target_market: '',
    funding_stage: '',
    team_size: null,
    location: '',
    revenue_model: '',
    competitive_advantage: '',
    growth_strategy: '',
  });

  const businessModelOptions = [
    'Just an idea',
    'Prototype',
    'B2B2C (Business to Business to Consumer)',,
    'Live',
    'Revenue-generating',
  ];

    const businessModelOptions1 = [
    'Solo founder',
    '>10 people',
    '<10 people'
  ];

  const handleInputChange = (field: keyof VentureFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleBusinessModelChange = (option: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      business_model: checked 
        ? [...prev.business_model, option]
        : prev.business_model.filter(item => item !== option)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create a venture.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.venture_name.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a venture name.",
        variant: "destructive",
      });
      return;
    }

       if (!formData.Tagline_Oneliner.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a Tagline/Oneliner.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('ventures')
        .insert({
          user_id: user.id,
          venture_name: formData.venture_name,
          Tagline_Oneliner: formData.Tagline_Oneliner,
          industry: formData.industry || null,
          business_model: formData.business_model.length > 0 ? formData.business_model : null,
          target_market: formData.target_market || null,
          funding_stage: formData.funding_stage || null,
          team_size: formData.team_size,
          location: formData.location || null,
          revenue_model: formData.revenue_model || null,
          competitive_advantage: formData.competitive_advantage || null,
          growth_strategy: formData.growth_strategy || null,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating venture:', error);
        toast({
          title: "Error",
          description: "Failed to create venture. Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success! 🎉",
        description: "Your venture has been created successfully!",
        variant: "default",
      });

      // Reset form
      setFormData({
        venture_name: '',
        Tagline_Oneliner: '',
        industry: '',
        business_model: [],
        target_market: '',
        funding_stage: '',
        team_size: null,
        location: '',
        revenue_model: '',
        competitive_advantage: '',
        growth_strategy: '',
      });

      onOpenChange(false);
      onVentureCreated?.(data);

    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl w-full mx-4 rounded-2xl border-0 shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center pb-4">
          <DialogTitle className="text-2xl font-semibold text-gray-900">
            Venture Creation
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 px-2">
          {/* Question 1: Venture Name */}
          <div className="space-y-2">
            <Input
              id="venture_name"
              value={formData.venture_name}
              onChange={(e) => handleInputChange('venture_name', e.target.value)}
              placeholder="Name of the venture"
              className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              required
            />
          </div>
            {/* Question 1: Tagline/One-liner */}
          <div className="space-y-2">
            <Input
              id="Tagline_Oneliner"
              value={formData.Tagline_Oneliner}
              onChange={(e) => handleInputChange('Tagline_Oneliner', e.target.value)}
              placeholder="Tagline/One-liner"
              className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              required
            />
          </div>

          {/* Question 2: Industry */}
          <div className="space-y-2">
            <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
              <SelectTrigger className="rounded-xl border-gray-200 focus:border-blue-500">
                <SelectValue placeholder="Select Industry/Domain" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 shadow-lg rounded-xl">
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="healthcare">Healthcare</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="education">Education</SelectItem>
                <SelectItem value="retail">Retail</SelectItem>
                <SelectItem value="manufacturing">Manufacturing</SelectItem>
                <SelectItem value="real-estate">Real Estate</SelectItem>
                <SelectItem value="food-beverage">Food & Beverage</SelectItem>
                <SelectItem value="entertainment">Entertainment</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

                   {/* Question 4: Target Market */}
          <div className="space-y-2">
            <Textarea
              id="target_market"
              value={formData.target_market}
              onChange={(e) => handleInputChange('target_market', e.target.value)}
              placeholder="Give us your elevator pitch (2-3 sentences)"
              className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500 min-h-[80px]"
            />
          </div>

          {/* Question 3: Business Model */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">
              3. Stage of Venture
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {businessModelOptions.map((option) => (
                <div key={option} className="flex items-center space-x-2">
                  <Checkbox
                    id={`business_model_${option}`}
                    checked={formData.business_model.includes(option)}
                    onCheckedChange={(checked) => handleBusinessModelChange(option, checked as boolean)}
                    className="rounded border-gray-300"
                  />
                  <Label 
                    htmlFor={`business_model_${option}`} 
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </div>

                    {/* Question 3: Current team size */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">
              3. Current team size
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {businessModelOptions1.map((option) => (
                <div key={option} className="flex items-center space-x-2">
                  <Checkbox
                    id={`business_model_${option}`}
                    checked={formData.business_model.includes(option)}
                    onCheckedChange={(checked) => handleBusinessModelChange(option, checked as boolean)}
                    className="rounded border-gray-300"
                  />
                  <Label 
                    htmlFor={`business_model_${option}`} 
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="px-6 py-2 rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-medium"
            >
              {loading ? 'Creating...' : 'Create Venture'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
