import React, { useState, useEffect } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, Save, Plus, CloudRain, MessageSquare } from 'lucide-react';
import { CreateVentureModal } from './CreateVentureModal';
import { WeatherUpdateModal } from './WeatherUpdateModal';
import { ConfessionModal } from './ConfessionModal';

interface FounderProfileDeepDiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

interface FormData {
  startup_stage: string;
  quick_pitch: string;
  market_tested: string;
  funding_plans: string;
  equity_split_approach: string;
  open_to_multiple_cofounders: string;
  vesting_schedule_preference: string;
  values_and_dealbreakers: string;
  three_year_vision: string;
}

export const FounderProfileDeepDiveModal: React.FC<FounderProfileDeepDiveModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  
  // Modal states for action cards
  const [createVentureModalOpen, setCreateVentureModalOpen] = useState(false);
  const [weatherUpdateModalOpen, setWeatherUpdateModalOpen] = useState(false);
  const [confessionModalOpen, setConfessionModalOpen] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    startup_stage: '',
    quick_pitch: '',
    market_tested: '',
    funding_plans: '',
    equity_split_approach: '',
    open_to_multiple_cofounders: '',
    vesting_schedule_preference: '',
    values_and_dealbreakers: '',
    three_year_vision: '',
  });

  const totalSteps = 3;

  // Load existing data when modal opens
  useEffect(() => {
    if (isOpen && user) {
      loadExistingData();
    }
  }, [isOpen, user]);

  // Check if profile is already completed
  useEffect(() => {
    if (user) {
      const completionKey = `founder_deepdive_complete_${user.id}`;
      const isAlreadyCompleted = localStorage.getItem(completionKey) === 'true';
      setIsCompleted(isAlreadyCompleted);
    }
  }, [user]);

  const loadExistingData = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('founder_profileprogresscircle')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setFormData({
          startup_stage: data.startup_stage || '',
          quick_pitch: data.quick_pitch || '',
          market_tested: data.market_tested || '',
          funding_plans: data.funding_plans || '',
          equity_split_approach: data.equity_split_approach || '',
          open_to_multiple_cofounders: data.open_to_multiple_cofounders || '',
          vesting_schedule_preference: data.vesting_schedule_preference || '',
          values_and_dealbreakers: data.values_and_dealbreakers || '',
          three_year_vision: data.three_year_vision || '',
        });
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-save on form change
  useEffect(() => {
    if (!user || isLoading) return;

    const timeoutId = setTimeout(() => {
      saveProgress();
    }, 1000); // Auto-save after 1 second of inactivity

    return () => clearTimeout(timeoutId);
  }, [formData, user, isLoading]);

  const saveProgress = async () => {
    if (!user || isLoading || isSaving) return;

    setIsSaving(true);
    try {
      // Save to founder_profileprogresscircle table
      const { error: profileError } = await supabase
        .from('founder_profileprogresscircle')
        .upsert({
          user_id: user.id,
          is_complete: false,
          ...formData,
        });

      if (profileError) {
        console.error('Supabase error details:', profileError);
        throw profileError;
      }
    } catch (error) {
      console.error('Error saving progress:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    if (!user) {
      console.error('No user found');
      toast({
        title: "Error",
        description: "User not authenticated. Please sign in again.",
        variant: "destructive",
      });
      return;
    }

    console.log('Form data being saved:', formData);
    console.log('User ID:', user.id);

    try {
      // Mark profile as complete and save final data
      const { data, error } = await supabase
        .from('founder_profileprogresscircle')
        .upsert({
          user_id: user.id,
          is_complete: true,
          ...formData,
        }, {
          onConflict: 'user_id'
        })
        .select();

      console.log('Upsert response:', { data, error });

      if (error) {
        console.error('Supabase error details:', error);
        throw error;
      }

      // Store permanent completion status in localStorage
      localStorage.setItem(`founder_deepdive_complete_${user.id}`, 'true');
      
      setIsCompleted(true);
      
      toast({
        title: "✨ Profile Deep Dive Completed!",
        description: "Your responses have been saved successfully.",
        duration: 3000,
      });
      onComplete?.();
    } catch (error) {
      console.error('Error completing profile:', error);
      toast({
        title: "Error",
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        
        <div className="space-y-3">
          <Label htmlFor="startup_stage" className="text-sm font-medium">
           1. What stage is your startup at?
          </Label>
          <RadioGroup
            value={formData.startup_stage}
            onValueChange={(value) => handleInputChange('startup_stage', value)}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="just_an_idea" id="just_an_idea" />
              <Label htmlFor="just_an_idea">Just an idea</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="mvp_prototype" id="mvp_prototype" />
              <Label htmlFor="mvp_prototype">MVP or prototype</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="live_early_users" id="live_early_users" />
              <Label htmlFor="live_early_users">Live with early users</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="revenue_generating" id="revenue_generating" />
              <Label htmlFor="revenue_generating">Revenue-generating</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-3">
          <Label htmlFor="quick_pitch" className="text-sm font-medium">
           2. Give us your quick pitch (2–3 sentences)
          </Label>
          <Textarea
            id="quick_pitch"
            value={formData.quick_pitch}
            onChange={(e) => handleInputChange('quick_pitch', e.target.value)}
            placeholder="Describe your startup in 2-3 sentences..."
            className="min-h-[80px]"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="market_tested" className="text-sm font-medium">
            3. Have you tested the market?
          </Label>
          <RadioGroup
            value={formData.market_tested}
            onValueChange={(value) => handleInputChange('market_tested', value)}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="paying_customers" id="paying_customers" />
              <Label htmlFor="paying_customers">Yes, with paying customers</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="beta_testers" id="beta_testers" />
              <Label htmlFor="beta_testers">Beta testers only</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="market_research" id="market_research" />
              <Label htmlFor="market_research">Market research only</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="not_yet" id="not_yet" />
              <Label htmlFor="not_yet">Not yet</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-3">
          <Label htmlFor="funding_plans" className="text-sm font-medium">
            4. Do you plan to raise funding soon?
          </Label>
          <RadioGroup
            value={formData.funding_plans}
            onValueChange={(value) => handleInputChange('funding_plans', value)}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="already_fundraising" id="already_fundraising" />
              <Label htmlFor="already_fundraising">Already fundraising</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="within_6_12_months" id="within_6_12_months" />
              <Label htmlFor="within_6_12_months">Within 6–12 months</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="bootstrapping" id="bootstrapping" />
              <Label htmlFor="bootstrapping">Bootstrapping for now</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="not_planning" id="not_planning" />
              <Label htmlFor="not_planning">Not planning to raise</Label>
            </div>
          </RadioGroup>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground mb-4">🔹 Partnership Preferences</h3>
        
        <div className="space-y-3">
          <Label htmlFor="equity_split" className="text-sm font-medium">
            5. Do you have a preferred equity split approach?
          </Label>
          <RadioGroup
            value={formData.equity_split_approach}
            onValueChange={(value) => handleInputChange('equity_split_approach', value)}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="equal_50_50" id="equal_50_50" />
              <Label htmlFor="equal_50_50">Equal (50/50)</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="based_on_contribution" id="based_on_contribution" />
              <Label htmlFor="based_on_contribution">Based on role/contribution</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="open_to_discussion" id="open_to_discussion" />
              <Label htmlFor="open_to_discussion">Open to discussion</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-3">
          <Label htmlFor="multiple_cofounders" className="text-sm font-medium">
           6. Are you open to multiple co-founders if the fit is right?
          </Label>
          <RadioGroup
            value={formData.open_to_multiple_cofounders}
            onValueChange={(value) => handleInputChange('open_to_multiple_cofounders', value)}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id="multiple_yes" />
              <Label htmlFor="multiple_yes">Yes</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id="multiple_no" />
              <Label htmlFor="multiple_no">No</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="depends" id="multiple_depends" />
              <Label htmlFor="multiple_depends">Depends</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-3">
          <Label htmlFor="vesting_schedule" className="text-sm font-medium">
           7. Would you consider a vesting schedule?
          </Label>
          <RadioGroup
            value={formData.vesting_schedule_preference}
            onValueChange={(value) => handleInputChange('vesting_schedule_preference', value)}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id="vesting_yes" />
              <Label htmlFor="vesting_yes">Yes</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="maybe" id="vesting_maybe" />
              <Label htmlFor="vesting_maybe">Maybe</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id="vesting_no" />
              <Label htmlFor="vesting_no">No</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-3">
          <Label htmlFor="values_dealbreakers" className="text-sm font-medium">
            8. Any values or deal-breakers you want us to know about? (Optional)
          </Label>
          <Input
            id="values_dealbreakers"
            value={formData.values_and_dealbreakers}
            onChange={(e) => handleInputChange('values_and_dealbreakers', e.target.value)}
            placeholder="e.g., Work-life balance, transparency, etc."
          />
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground mb-4">🔹 Long-Term Vision</h3>
        
        <div className="space-y-3">
          <Label htmlFor="three_year_vision" className="text-sm font-medium">
           9. Where do you want this company to be culturally and in impact?
          </Label>
          <p className="text-sm text-muted-foreground">
            Note: This answer is shown on your profile, but not required for signup.
          </p>
          <Textarea
            id="three_year_vision"
            value={formData.three_year_vision}
            onChange={(e) => handleInputChange('three_year_vision', e.target.value)}
            placeholder="Describe your vision for the company's culture and impact in 3 years..."
            className="min-h-[120px]"
          />
        </div>
      </div>
    </div>
  );

  const renderActionCards = () => (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">🎉 You're all set! Here's what you can do next:</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Create New Venture Card */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCreateVentureModalOpen(true)}>
          <CardContent className="p-4 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Plus className="w-6 h-6 text-green-600" />
            </div>
            <h4 className="font-semibold text-sm mb-1">Create New Venture</h4>
            <p className="text-xs text-muted-foreground">Start building your next big idea</p>
          </CardContent>
        </Card>

        {/* Post Weather Report Card */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setWeatherUpdateModalOpen(true)}>
          <CardContent className="p-4 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <CloudRain className="w-6 h-6 text-blue-600" />
            </div>
            <h4 className="font-semibold text-sm mb-1">Post Weather Report</h4>
            <p className="text-xs text-muted-foreground">Share your startup updates</p>
          </CardContent>
        </Card>

        {/* Share Confession Card */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setConfessionModalOpen(true)}>
          <CardContent className="p-4 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <MessageSquare className="w-6 h-6 text-purple-600" />
            </div>
            <h4 className="font-semibold text-sm mb-1">Share Confession</h4>
            <p className="text-xs text-muted-foreground">Open up about your journey</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Founder Profile Deep Dive
          </DialogTitle>
          <div className="flex items-center gap-2 mt-4">
            <div className="flex-1 bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              />
            </div>
            <span className="text-sm text-muted-foreground">
              {currentStep} of {totalSteps}
            </span>
            {isSaving && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Save className="w-3 h-3" />
                <span>Saving...</span>
              </div>
            )}
          </div>
        </DialogHeader>

        <div className="py-6">
          {isCompleted && renderActionCards()}
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          {currentStep < totalSteps ? (
            <Button
              onClick={handleNext}
              className="flex items-center gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
            >
              <Save className="w-4 h-4" />
              Complete Deep Dive
            </Button>
          )}
        </div>

        {/* Action Modals */}
        <CreateVentureModal 
          open={createVentureModalOpen} 
          onOpenChange={setCreateVentureModalOpen} 
        />
        
        <WeatherUpdateModal
          open={weatherUpdateModalOpen}
          onOpenChange={setWeatherUpdateModalOpen}
          onUpdatePosted={() => {}}
        />
        
        <ConfessionModal
          open={confessionModalOpen}
          onOpenChange={setConfessionModalOpen}
          onConfessionSubmitted={() => {}}
        />
      </DialogContent>
    </Dialog>
  );
};