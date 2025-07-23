import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Upload } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PitchdeckSlideModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSlideCreated?: () => void;
}

const colorSwatches = [
  '#4363E3',
  '#6634F2',
  '#1C1C1C',
  '#2A3F5C',
  '#180C46',
];

export const PitchdeckSlideModal: React.FC<PitchdeckSlideModalProps> = ({
  open,
  onOpenChange,
  onSlideCreated,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedColor, setSelectedColor] = useState(colorSwatches[0]);
  const [customColor, setCustomColor] = useState('#FF0000');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    ventureName: '',
    logo: null as File | null,
    category: '',
    marketShare: '',
    stage: '',
    ask: '',
    caption: '',
    userInput: '',
    radioSelection: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
      if (!allowedTypes.includes(file.type)) {
        toast({ title: 'Invalid File Type', description: 'Please upload PNG, JPG, JPEG, or SVG.', variant: 'destructive' });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: 'File Too Large', description: 'Please upload an image smaller than 5MB.', variant: 'destructive' });
        return;
      }
      setFormData(prev => ({ ...prev, logo: file }));
    }
  };

  const uploadLogo = async (file: File): Promise<string | null> => {
    if (!user) return null;
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      const filePath = fileName;
      const { data, error } = await supabase.storage
        .from('pitchdeck-images')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });
      if (error) {
        toast({ title: 'Upload Error', description: `Failed: ${error.message}`, variant: 'destructive' });
        return null;
      }
      const { data: publicUrlData } = supabase.storage
        .from('pitchdeck-images')
        .getPublicUrl(filePath);
      return publicUrlData.publicUrl;
    } catch (error) {
      toast({ title: 'Upload Error', description: 'Unexpected error occurred.', variant: 'destructive' });
      return null;
    }
  };

  const handleCreateSlide = async () => {
    if (!user) {
      toast({ title: 'Authentication Required', description: 'Please log in.', variant: 'destructive' });
      return;
    }
    if (!formData.ventureName || !formData.category || !formData.marketShare || !formData.stage || !formData.ask) {
      toast({ title: 'Missing Information', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }
    if (!formData.logo) {
      toast({ title: 'Image Required', description: 'Please upload an image.', variant: 'destructive' });
      return;
    }

    setLoading(true);

    try {
      const logoUrl = await uploadLogo(formData.logo);
      if (!logoUrl) return;

      const { error } = await supabase.from('pitchdeck_slides').insert({
        user_id: user.id,
        venture_name: formData.ventureName,
        logo_url: logoUrl,
        category: formData.category,
        description: formData.caption,
        market_share: formData.marketShare,
        stage: formData.stage,
        ask: formData.ask,
        background_color: selectedColor,
      });

      if (error) {
        toast({ title: 'Error', description: `Creation failed: ${error.message}`, variant: 'destructive' });
        return;
      }

      toast({ title: 'Success!', description: 'Pitch deck slide created.' });

      setFormData({
        ventureName: '',
        logo: null,
        category: '',
        marketShare: '',
        stage: '',
        ask: '',
        caption: '',
        userInput: '',
        radioSelection: '',
      });
      setSelectedColor(colorSwatches[0]);

      onSlideCreated?.();
      onOpenChange(false);
    } catch (error) {
      toast({ title: 'Error', description: 'Unexpected error.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl w-full mx-4 rounded-3xl border-0 shadow-2xl bg-white p-0 overflow-hidden">
        <DialogHeader className="px-8 pt-8 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-3xl font-bold text-gray-900">
              Pitchdeck Slides
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="px-8 pb-8 pt-6 space-y-6">
          {/* Color Swatches */}
          <div className="flex items-center space-x-4">
            {colorSwatches.map((color, index) => (
              <button
                key={index}
                onClick={() => setSelectedColor(color)}
                className={`w-20 h-20 rounded-2xl transition-all duration-200 hover:scale-110 ${
                  selectedColor === color
                    ? 'ring-4 ring-gray-300 ring-offset-2'
                    : 'hover:ring-2 hover:ring-gray-200 hover:ring-offset-1'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
            <div className="relative">
              <input
                type="color"
                value={customColor}
                onChange={(e) => {
                  setCustomColor(e.target.value);
                  setSelectedColor(e.target.value);
                }}
                className="w-12 h-12 rounded-2xl border-0 cursor-pointer opacity-0 absolute inset-0"
              />
              <div
                className={`w-12 h-12 rounded-2xl border-4 border-white shadow-lg transition-all duration-200 hover:scale-110 cursor-pointer ${
                  selectedColor === customColor
                    ? 'ring-4 ring-gray-300 ring-offset-2'
                    : 'hover:ring-2 hover:ring-gray-200 hover:ring-offset-1'
                }`}
                style={{
                  background: `conic-gradient(
                    hsl(0, 100%, 50%),
                    hsl(60, 100%, 50%),
                    hsl(120, 100%, 50%),
                    hsl(180, 100%, 50%),
                    hsl(240, 100%, 50%),
                    hsl(300, 100%, 50%),
                    hsl(360, 100%, 50%)
                  )`,
                }}
              >
                <div className="w-full h-full rounded-xl bg-white flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full" style={{ backgroundColor: customColor }} />
                </div>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              placeholder="Name of the venture"
              value={formData.ventureName}
              onChange={(e) => handleInputChange('ventureName', e.target.value)}
              className="h-14 rounded-2xl border-gray-200 text-lg placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <label className="relative cursor-pointer">
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/svg+xml"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <div className="h-14 rounded-2xl border-2 border-dashed border-gray-200 hover:border-purple-300 flex items-center justify-center transition-colors duration-200">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Upload className="h-5 w-5" />
                  <span className="text-lg">{formData.logo ? formData.logo.name : 'Upload Logo'}</span>
                </div>
              </div>
            </label>
            <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
              <SelectTrigger className="h-14 rounded-2xl border-gray-200 text-lg">
                <SelectValue placeholder="Select Industry/Domain" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fintech">FinTech</SelectItem>
                <SelectItem value="healthtech">HealthTech</SelectItem>
                <SelectItem value="edtech">EdTech</SelectItem>
                <SelectItem value="ecommerce">E-commerce</SelectItem>
                <SelectItem value="saas">SaaS</SelectItem>
                <SelectItem value="ai">AI/ML</SelectItem>
                <SelectItem value="blockchain">Blockchain</SelectItem>
              </SelectContent>
            </Select>
            <Select value={formData.stage} onValueChange={(value) => handleInputChange('stage', value)}>
              <SelectTrigger className="h-14 rounded-2xl border-gray-200 text-lg">
                <SelectValue placeholder="Select Funding Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ideation">Ideation</SelectItem>
                <SelectItem value="pre-seed">Pre-Seed</SelectItem>
                <SelectItem value="seed">Seed</SelectItem>
                <SelectItem value="series-a">Series A</SelectItem>
                <SelectItem value="series-b">Series B</SelectItem>
                <SelectItem value="growth">Growth</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* RadioGroup and Textareas */}
          <div className="space-y-6 w-full">
            <div className="w-full">
              <Label className="text-lg font-medium text-gray-700 whitespace-nowrap">
                Equity range you're offering
              </Label>
              <RadioGroup
                value={formData.radioSelection}
                onValueChange={(value) => handleInputChange('radioSelection', value)}
                className="flex flex-row gap-4 w-full overflow-x-auto"
              >
                {[
                  { value: 'growth', label: '10-20%' },
                  { value: 'product', label: '20-40%' },
                  { value: 'market', label: '40%+' },
                  { value: 'funding', label: 'Open to negotiation' },
                ].map(({ value, label }) => (
                  <div
                    key={value}
                    className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50 transition-colors w-full sm:w-auto"
                  >
                    <RadioGroupItem value={value} id={value} />
                    <Label htmlFor={value} className="cursor-pointer text-lg">{label}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <Textarea
              placeholder="Give us your elevator pitch (2-3 sentences)"
              value={formData.caption}
              onChange={(e) => handleInputChange('caption', e.target.value)}
              className="w-full min-h-32 rounded-2xl border-gray-200 text-lg placeholder:text-gray-400 resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />

            <Textarea
              placeholder="Company values or deal-breakers"
              value={formData.userInput}
              onChange={(e) => handleInputChange('userInput', e.target.value)}
              className="w-full min-h-24 rounded-2xl border-gray-200 text-lg placeholder:text-gray-400 resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />

            <div className="flex justify-end pt-4">
              <Button
                onClick={handleCreateSlide}
                disabled={loading || !formData.logo}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : 'Create Slide'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
