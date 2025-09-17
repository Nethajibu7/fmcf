import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Upload } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PitchdeckSlideModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSlideCreated?: () => void;
}

interface ExistingVenture {
  id: string;
  venture_name: string;
}

const colorSwatches = [
  '#4363E3', // Navy
  '#7C3AED', // Purple
  '#1F2937', // Dark Gray
  '#1E40AF', // Navy
  '#312E81', // Dark Purple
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
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [existingVentures, setExistingVentures] = useState<ExistingVenture[]>([]);
  const [formData, setFormData] = useState({
    venture_name: '',
    logo: null as File | null,
    category: '',
    stage: '',
    caption: '',
    additionalInfo: '',
    priorityLevel: '',
    equityRange: '',
  });

  // Check if all required fields are filled
  const isFormValid = formData.venture_name && 
                      formData.category && 
                      formData.stage && 
                      formData.equityRange && 
                      formData.logo;

  useEffect(() => {
    if (open && user) {
      fetchExistingVentures();
    }
  }, [open, user]);

  const fetchExistingVentures = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('ventures')
        .select('id, venture_name')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching existing ventures:', error);
        return;
      }

      setExistingVentures(data || []);
    } catch (error) {
      console.error('Error fetching ventures:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a PNG, JPG, JPEG, or SVG file.",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please upload an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }

      setFormData(prev => ({
        ...prev,
        logo: file
      }));
    }
  };

  const uploadLogo = async (file: File): Promise<string | null> => {
    if (!user) return null;

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      const filePath = fileName;

      console.log('Uploading file to path:', filePath);

      const { data, error } = await supabase.storage
        .from('pitchdeck-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Error uploading logo:', error);
        toast({
          title: "Upload Error",
          description: `Failed to upload image: ${error.message}`,
          variant: "destructive",
        });
        return null;
      }

      console.log('Upload successful:', data);

      const { data: publicUrlData } = supabase.storage
        .from('pitchdeck-images')
        .getPublicUrl(filePath);

      console.log('Public URL:', publicUrlData.publicUrl);
      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Unexpected error during upload:', error);
      toast({
        title: "Upload Error",
        description: "An unexpected error occurred during upload.",
        variant: "destructive",
      });
      return null;
    }
  };

  const handleCreateSlide = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to create a pitch deck slide.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.venture_name || !formData.category || !formData.stage || !formData.equityRange) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.logo) {
      toast({
        title: "Image Required",
        description: "Please upload an image before creating the slide.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      console.log('Starting image upload...');
      const logoUrl = await uploadLogo(formData.logo);
      
      if (!logoUrl) {
        console.error('Failed to upload logo');
        return;
      }

      console.log('Image uploaded successfully, creating slide record...');

      const { error } = await supabase
        .from('pitchdeck_slides')
        .insert({
          user_id: user.id,
          venture_name: formData.venture_name,
          logo_url: logoUrl,
          category: formData.category,
          description: formData.caption,
          market_share: formData.additionalInfo,
          stage: formData.stage,
          ask: formData.priorityLevel,
          equity_range: formData.equityRange,
          background_color: selectedColor,
        });

      if (error) {
        console.error('Error creating slide:', error);
        toast({
          title: "Error",
          description: `Failed to create pitch deck slide: ${error.message}`,
          variant: "destructive",
        });
        return;
      }

      console.log('Slide created successfully');

      toast({
        title: "Success!",
        description: "Your pitch deck slide has been created successfully.",
      });

      // Reset form
      setFormData({
        venture_name: '',
        logo: null,
        category: '',
        stage: '',
        caption: '',
        additionalInfo: '',
        priorityLevel: '',
        equityRange: '',
      });
      setSelectedColor(colorSwatches[0]);

      // Only call the callback, don't navigate or create venture cards
      onSlideCreated?.();
      onOpenChange(false);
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
      <DialogContent className="sm:max-w-2xl w-full mx-4 rounded-3xl border-0 shadow-2xl bg-white p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header */}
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
                    ? 'ring-4 ring-primary ring-offset-2'
                    : 'hover:ring-2 hover:ring-gray-200 hover:ring-offset-1'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
            
            {/* Manual Color Picker */}
            <div className="relative">
              <button
                onClick={() => setShowColorPicker(!showColorPicker)}
                className={`w-20 h-20 rounded-2xl border-4 border-white shadow-lg transition-all duration-200 hover:scale-110 cursor-pointer relative overflow-hidden ${
                  showColorPicker
                    ? 'ring-4 ring-primary ring-offset-2'
                    : 'hover:ring-2 hover:ring-gray-200 hover:ring-offset-1'
                }`}
                style={{
                  background: `linear-gradient(135deg, 
                    #ff0000 0%, #ff8800 16%, #ffff00 32%, 
                    #00ff00 48%, #0088ff 64%, #4400ff 80%, #ff0044 100%)`
                }}
              >
                <div className="absolute inset-2 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <div 
                    className="w-8 h-8 rounded-full border-2 border-white"
                    style={{ backgroundColor: selectedColor }}
                  />
                </div>
              </button>
              
              {/* Color Picker Dropdown */}
              {showColorPicker && (
                <div className="absolute p-4 bg-white rounded-2xl shadow-2xl border z-50 min-w-[280px]" style={{ left: '-176px', top: '101px' }}>
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-900">Choose Color</h4>
                    
                    {/* Predefined colors */}
                    <div className="grid grid-cols-6 gap-2">
                      {[ 
                        '#F1948A', '#85C1E9', '#F4D03F', '#A569BD', '#5DADE2', '#58D68D'
                      ].map((color) => (
                        <button
                          key={color}
                          onClick={() => {
                            setSelectedColor(color);
                            setShowColorPicker(false);
                          }}
                          className="w-8 h-8 rounded-lg border-2 border-gray-200 hover:scale-110 transition-transform"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    
                    {/* Custom color input */}
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={customColor}
                        onChange={(e) => setCustomColor(e.target.value)}
                        className="w-10 h-10 rounded-lg border cursor-pointer"
                      />
                      <button
                        onClick={() => {
                          setSelectedColor(customColor);
                          setShowColorPicker(false);
                        }}
                        className="px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
                      >
                        Use Custom
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-600 font-medium">
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Venture Name */}
            <div className="md:col-span-1">
              <Select value={formData.venture_name} onValueChange={(value) => handleInputChange('venture_name', value)}>
                <SelectTrigger className="h-14 rounded-2xl border-gray-200 text-lg">
                  <SelectValue placeholder="Select or enter venture name" />
                </SelectTrigger>
                <SelectContent>
                  {existingVentures.map((venture) => (
                    <SelectItem key={venture.id} value={venture.venture_name}>
                      {venture.venture_name}
                    </SelectItem>
                  ))}
                  {existingVentures.length === 0 && (
                    <SelectItem value="no-ventures" disabled>
                      No existing ventures found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Upload Logo */}
            <div className="md:col-span-1">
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
                    <span className="text-lg">
                      {formData.logo ? formData.logo.name : 'Upload Logo'}
                    </span>
                  </div>
                </div>
              </label>
            </div>

            {/* Select Category */}
            <div className="md:col-span-1">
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
            </div>

            {/* Select Stage */}
            <div className="md:col-span-1">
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
          </div>

          {/* Equity range you're offering Radio Options */}
     <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-900">
          Equity range you're offering
        </h3>
        <RadioGroup
          value={formData.equityRange}
          onValueChange={(value) => handleInputChange("equityRange", value)}
          className="flex grid-cols-2 gap-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="10-20%" id="range-10-20" />
            <Label htmlFor="range-10-20" className="text-lg">10-20%</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="20-40%" id="range-20-40" />
            <Label htmlFor="range-20-40" className="text-lg">20-40%</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="40%+" id="range-40plus" />
            <Label htmlFor="range-40plus" className="text-lg">40%+</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Open to negotiation" id="range-open" />
            <Label htmlFor="range-open" className="text-lg">Open to negotiation</Label>
          </div>
        </RadioGroup>
      </div>

          {/* Caption */}
          <div>
            <Textarea
              placeholder="Give us your elevator pitch (2-3 sentences)"
              value={formData.caption}
              onChange={(e) => handleInputChange('caption', e.target.value)}
              maxLength={200}
              className="min-h-32 rounded-2xl border-gray-200 text-lg placeholder:text-gray-400 resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <div className={`text-sm mt-1 ${
              formData.caption.length < 1 || formData.caption.length > 200 
                ? 'text-red-500' 
                : 'text-gray-500'
            }`}>
              Minimum 1 | Maximum {formData.caption.length}/200
            </div>
          </div>

          {/* Additional Information */}
          <div>
            <Textarea
              placeholder="Company values or deal-breakers"
              value={formData.additionalInfo}
              onChange={(e) => handleInputChange('additionalInfo', e.target.value)}
              maxLength={200}
              className="min-h-32 rounded-2xl border-gray-200 text-lg placeholder:text-gray-400 resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <div className={`text-sm mt-1 ${
              formData.additionalInfo.length < 1 || formData.additionalInfo.length > 200 
                ? 'text-red-500' 
                : 'text-gray-500'
            }`}>
              Minimum 1 | Maximum {formData.additionalInfo.length}/200
            </div>
          </div>

          {/* Create Button */}
          <div className="flex justify-end pt-4">
            <Button
              onClick={handleCreateSlide}
              disabled={loading || !isFormValid}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Slide'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};