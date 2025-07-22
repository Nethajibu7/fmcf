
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
  '#4363E3', // Navy
  '#6634F2', // Purple
  '#1C1C1C', // Dark Gray
  '#2A3F5C', // Navy
  '#180C46', // Dark Purple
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
  });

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

    if (!formData.ventureName || !formData.category || !formData.marketShare || !formData.stage || !formData.ask) {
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
        ventureName: '',
        logo: null,
        category: '',
        marketShare: '',
        stage: '',
        ask: '',
        caption: '',
      });
      setSelectedColor(colorSwatches[0]);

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
      <DialogContent className="sm:max-w-2xl w-full mx-4 rounded-3xl border-0 shadow-2xl bg-white p-0 overflow-hidden">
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
                    ? 'ring-4 ring-gray-300 ring-offset-2'
                    : 'hover:ring-2 hover:ring-gray-200 hover:ring-offset-1'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
            {/* Custom Color Picker */}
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

               {/* SVG icon as color picker */}
  <div
    className="cursor-pointer transition-transform hover:scale-110"
    onClick={handleIconClick}
    style={{ width: "60px", height: "60px" }}
  >
    <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180" fill="none">
<g filter="url(#filter0_d_1378_30334)">
<rect x="40.5" y="15.5" width="99" height="99" rx="19.5" stroke="url(#paint0_linear_1378_30334)" shape-rendering="crispEdges"/>
<g clip-path="url(#clip0_1378_30334)">
<mask id="mask0_1378_30334" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="50" y="25" width="80" height="80">
<path d="M129.996 25H50.0039V105H129.996V25Z" fill="white"/>
</mask>
<g mask="url(#mask0_1378_30334)">
<path fill-rule="evenodd" clip-rule="evenodd" d="M95.2064 104.604C87.9138 105.563 81.4969 104.718 74.7025 101.902C67.9081 99.0859 62.7746 95.1452 58.2979 89.3171C53.8211 83.4815 51.345 77.5024 50.3862 70.2098C49.4274 62.9172 50.2654 56.5003 53.0813 49.7059C55.8972 42.9115 59.8379 37.778 65.6735 33.3013C71.5091 28.817 77.4882 26.3408 84.7808 25.382C92.0734 24.4233 98.4904 25.2688 105.285 28.0847C112.079 30.9006 117.213 34.8413 121.689 40.6694C126.166 46.505 128.642 52.484 129.601 59.7767C130.56 67.0693 129.714 73.4862 126.906 80.2806C124.09 87.075 120.149 92.2085 114.314 96.6852C108.478 101.162 102.499 103.646 95.2064 104.604Z" fill="white"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L88.2559 25.0831C89.4788 25.0302 90.5131 25.0302 91.7361 25.0831L89.9922 64.9962Z" fill="#FFFF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L91.7361 104.909C90.5131 104.962 89.4788 104.962 88.2559 104.909L89.9922 64.9962Z" fill="#0000FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9963L91.7361 25.083C92.9666 25.1359 93.9933 25.2265 95.2088 25.385L89.9922 64.9963Z" fill="#FFEA00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L88.2559 104.909C87.0253 104.857 85.9986 104.766 84.7832 104.607L89.9922 64.9962Z" fill="#0015FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L95.2088 25.385C96.4242 25.5435 97.4434 25.7247 98.6437 25.989L89.9922 64.9962Z" fill="#FFD500"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9916 64.9962L84.7826 104.607C83.5672 104.449 82.548 104.268 81.3477 104.004L89.9916 64.9962Z" fill="#002AFF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L98.6437 25.989C99.8365 26.2607 100.841 26.525 102.011 26.8949L89.9922 64.9962Z" fill="#FFC000"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9914 64.9962L81.3475 104.004C80.1547 103.732 79.1506 103.468 77.9805 103.098L89.9914 64.9962Z" fill="#003FFF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L102.011 26.8949C103.181 27.2648 104.155 27.6196 105.287 28.0877L89.9922 64.9962Z" fill="#FFAA00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9924 64.9962L77.9815 103.098C76.8113 102.728 75.8375 102.373 74.7051 101.905L89.9924 64.9962Z" fill="#0055FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L105.287 28.0877C106.419 28.5557 107.356 28.9936 108.443 29.5598L89.9922 64.9962Z" fill="#FF9500"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9918 64.9962L74.7044 101.905C73.572 101.437 72.6359 100.999 71.5488 100.433L89.9918 64.9962Z" fill="#006AFF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L108.443 29.5598C109.53 30.126 110.428 30.6469 111.462 31.3037L89.9922 64.9962Z" fill="#FF8000"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.992 64.9962L71.549 100.433C70.4619 99.8665 69.5636 99.3456 68.5293 98.6888L89.992 64.9962Z" fill="#007FFF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9963L111.462 31.3037C112.497 31.9605 113.342 32.5569 114.316 33.3042L89.9922 64.9963Z" fill="#FF6B00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9921 64.9962L68.5294 98.6888C67.4952 98.032 66.6496 97.4356 65.6758 96.6883L89.9921 64.9962Z" fill="#0094FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9963L114.316 33.3043C115.29 34.0441 116.083 34.716 116.989 35.5389L89.9922 64.9963Z" fill="#FF5500"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9927 64.9962L65.6764 96.6883C64.7025 95.9484 63.9098 95.2765 63.0039 94.4537L89.9927 64.9962Z" fill="#00AAFF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L116.989 35.5388C117.887 36.3693 118.619 37.1016 119.45 38.0075L89.9922 64.9962Z" fill="#FF4000"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9928 64.9962L63.004 94.4536C62.1057 93.6232 61.3658 92.8909 60.543 91.985L89.9928 64.9962Z" fill="#00BFFF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L119.45 38.0074C120.28 38.9058 120.944 39.706 121.692 40.6724L89.9922 64.9962Z" fill="#FF2B00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9928 64.9962L60.5429 91.985C59.7125 91.0791 59.0482 90.2864 58.3008 89.3201L89.9928 64.9962Z" fill="#00D4FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L121.692 40.6724C122.439 41.6462 123.028 42.4993 123.692 43.5336L89.9922 64.9962Z" fill="#FF1600"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9914 64.9962L58.2994 89.3201C57.552 88.3463 56.9556 87.4932 56.2988 86.4589L89.9914 64.9962Z" fill="#00E9FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L123.692 43.5335C124.349 44.5678 124.87 45.4586 125.436 46.5457L89.9922 64.9962Z" fill="#FF0000"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9931 64.9962L56.3005 86.4589C55.6437 85.4247 55.1228 84.5339 54.5566 83.4468L89.9931 64.9962Z" fill="#00FFFF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L125.436 46.5457C126.002 47.6328 126.44 48.5765 126.908 49.7089L89.9922 64.9962Z" fill="#FF0015"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9925 64.9962L54.5561 83.4467C53.9899 82.3596 53.552 81.416 53.084 80.2836L89.9925 64.9962Z" fill="#00FFEA"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L126.908 49.7089C127.376 50.8413 127.731 51.8151 128.101 52.9853L89.9922 64.9962Z" fill="#FF002A"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.992 64.9962L53.0834 80.2836C52.6154 79.1512 52.2605 78.1773 51.8906 77.0072L89.992 64.9962Z" fill="#00FFD5"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L128.101 52.9853C128.463 54.1554 128.735 55.1519 128.999 56.3523L89.9922 64.9962Z" fill="#FF003F"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9919 64.9962L51.8906 77.0072C51.5282 75.8371 51.2564 74.8405 50.9922 73.6402L89.9919 64.9962Z" fill="#00FFC0"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L128.999 56.3523C129.264 57.5451 129.445 58.5642 129.603 59.7796L89.9922 64.9962Z" fill="#FF0055"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9923 64.9962L50.9926 73.6402C50.7284 72.4474 50.5472 71.4283 50.3887 70.2128L89.9923 64.9962Z" fill="#00FFAA"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L129.603 59.7797C129.762 60.9951 129.853 62.0294 129.905 63.2523L89.9922 64.9962Z" fill="#FF006A"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9916 64.9962L50.3879 70.2128C50.2294 68.9974 50.1388 67.9631 50.0859 66.7401L89.9916 64.9962Z" fill="#00FF95"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L129.905 63.2523C129.966 64.4753 129.966 65.5171 129.905 66.7401L89.9922 64.9962Z" fill="#FF007F"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.992 64.9962L50.0863 66.7401C50.0259 65.5171 50.0259 64.4753 50.0863 63.2523L89.992 64.9962Z" fill="#00FF80"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L129.905 66.7401C129.853 67.9631 129.762 68.9974 129.603 70.2128L89.9922 64.9962Z" fill="#FF0094"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9916 64.9962L50.0859 63.2523C50.1388 62.0294 50.2294 60.9951 50.3879 59.7797L89.9916 64.9962Z" fill="#00FF6B"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L129.603 70.2128C129.445 71.4283 129.264 72.4474 128.999 73.6402L89.9922 64.9962Z" fill="#FF00AA"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9923 64.9962L50.3887 59.7796C50.5472 58.5642 50.7284 57.5451 50.9926 56.3523L89.9923 64.9962Z" fill="#00FF55"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L128.999 73.6402C128.735 74.8405 128.463 75.8371 128.101 77.0072L89.9922 64.9962Z" fill="#FF00BF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9919 64.9962L50.9922 56.3523C51.2564 55.1519 51.5282 54.1554 51.8906 52.9853L89.9919 64.9962Z" fill="#00FF40"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L128.101 77.0072C127.731 78.1773 127.376 79.1512 126.908 80.2836L89.9922 64.9962Z" fill="#FF00D4"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.992 64.9962L51.8906 52.9853C52.2605 51.8151 52.6154 50.8413 53.0834 49.7089L89.992 64.9962Z" fill="#00FF2B"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L126.908 80.2836C126.44 81.416 126.002 82.3596 125.436 83.4467L89.9922 64.9962Z" fill="#FF00E9"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9925 64.9962L53.084 49.7089C53.552 48.5765 53.9899 47.6328 54.5561 46.5457L89.9925 64.9962Z" fill="#00FF16"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L125.436 83.4468C124.87 84.5339 124.349 85.4247 123.692 86.4589L89.9922 64.9962Z" fill="#FF00FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9931 64.9962L54.5566 46.5457C55.1228 45.4586 55.6437 44.5678 56.3005 43.5335L89.9931 64.9962Z" fill="#00FF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L123.692 86.4589C123.028 87.4932 122.439 88.3463 121.692 89.3201L89.9922 64.9962Z" fill="#EA00FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9914 64.9962L56.2988 43.5336C56.9556 42.4993 57.552 41.6462 58.2994 40.6724L89.9914 64.9962Z" fill="#15FF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L121.692 89.3201C120.944 90.2864 120.28 91.0791 119.45 91.985L89.9922 64.9962Z" fill="#D500FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9928 64.9962L58.3008 40.6724C59.0482 39.706 59.7125 38.9058 60.5429 38.0074L89.9928 64.9962Z" fill="#2AFF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L119.45 91.985C118.619 92.8909 117.887 93.6232 116.989 94.4536L89.9922 64.9962Z" fill="#C000FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9928 64.9962L60.543 38.0075C61.3658 37.1016 62.1057 36.3693 63.004 35.5388L89.9928 64.9962Z" fill="#3FFF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L116.989 94.4537C116.083 95.2765 115.29 95.9484 114.316 96.6883L89.9922 64.9962Z" fill="#AA00FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9927 64.9963L63.0039 35.5389C63.9098 34.716 64.7025 34.0441 65.6764 33.3043L89.9927 64.9963Z" fill="#55FF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L114.316 96.6883C113.342 97.4356 112.497 98.032 111.462 98.6888L89.9922 64.9962Z" fill="#9500FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9921 64.9963L65.6758 33.3042C66.6496 32.5569 67.4952 31.9605 68.5294 31.3037L89.9921 64.9963Z" fill="#6AFF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L111.462 98.6888C110.428 99.3456 109.53 99.8665 108.443 100.433L89.9922 64.9962Z" fill="#8000FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.992 64.9962L68.5293 31.3037C69.5636 30.6469 70.4619 30.126 71.549 29.5598L89.992 64.9962Z" fill="#7FFF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L108.443 100.433C107.356 100.999 106.419 101.437 105.287 101.905L89.9922 64.9962Z" fill="#6B00FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9918 64.9962L71.5488 29.5598C72.6359 28.9936 73.572 28.5557 74.7044 28.0877L89.9918 64.9962Z" fill="#94FF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L105.287 101.905C104.155 102.373 103.181 102.728 102.011 103.098L89.9922 64.9962Z" fill="#5500FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9924 64.9962L74.7051 28.0877C75.8375 27.6196 76.8113 27.2648 77.9815 26.8949L89.9924 64.9962Z" fill="#AAFF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L102.011 103.098C100.841 103.468 99.8365 103.732 98.6437 104.004L89.9922 64.9962Z" fill="#4000FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9914 64.9962L77.9805 26.8949C79.1506 26.525 80.1547 26.2607 81.3475 25.989L89.9914 64.9962Z" fill="#BFFF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L98.6437 104.004C97.4434 104.268 96.4242 104.449 95.2088 104.607L89.9922 64.9962Z" fill="#2B00FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9916 64.9962L81.3477 25.989C82.548 25.7247 83.5672 25.5435 84.7826 25.385L89.9916 64.9962Z" fill="#D4FF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9962L95.2088 104.607C93.9933 104.766 92.9666 104.857 91.7361 104.909L89.9922 64.9962Z" fill="#1600FF"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M89.9922 64.9963L84.7832 25.385C85.9986 25.2265 87.0253 25.1359 88.2559 25.083L89.9922 64.9963Z" fill="#E9FF00"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M91.7369 78.2075C89.306 78.5321 87.1695 78.2528 84.8972 77.3092C82.6324 76.373 80.9263 75.0595 79.4315 73.1117C77.9367 71.1716 77.1139 69.171 76.7892 66.7401C76.4722 64.3092 76.7515 62.1728 77.6952 59.908C78.6313 57.6432 79.9449 55.9295 81.8926 54.4347C83.8327 52.94 85.8258 52.1171 88.2566 51.8C90.6875 51.4754 92.8315 51.7623 95.0963 52.6984C97.3611 53.6345 99.0748 54.9481 100.57 56.8958C102.057 58.8435 102.887 60.8366 103.204 63.2674C103.529 65.6983 103.242 67.8348 102.306 70.0996C101.37 72.3644 100.056 74.078 98.1085 75.5728C96.1608 77.0676 94.1677 77.8905 91.7369 78.2075Z" fill="white"/>
</g>
</g>
</g>
<defs>
<filter id="filter0_d_1378_30334" x="0" y="0" width="180" height="180" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="25"/>
<feGaussianBlur stdDeviation="20"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_1378_30334"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_1378_30334" result="shape"/>
</filter>
<linearGradient id="paint0_linear_1378_30334" x1="40" y1="65" x2="140" y2="65" gradientUnits="userSpaceOnUse">
<stop stop-color="#205CD3"/>
<stop offset="1" stop-color="#6734F3"/>
</linearGradient>
<clipPath id="clip0_1378_30334">
<rect width="79.9925" height="80" fill="white" transform="translate(50.0039 25)"/>
</clipPath>
</defs>
</svg>
    </div>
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
                  )`
                }}
              >
                <div className="w-full h-full rounded-xl bg-white flex items-center justify-center">
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ backgroundColor: customColor }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Venture Name */}
            <div className="md:col-span-1">
              <Input
                placeholder="Name of the venture"
                value={formData.ventureName}
                onChange={(e) => handleInputChange('ventureName', e.target.value)}
                className="h-14 rounded-2xl border-gray-200 text-lg placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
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
                  <SelectValue placeholder="Select Category" />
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

            {/* Market Share */}
            <div className="md:col-span-1">
              <Input
                placeholder="Type Market Share"
                value={formData.marketShare}
                onChange={(e) => handleInputChange('marketShare', e.target.value)}
                className="h-14 rounded-2xl border-gray-200 text-lg placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Select Stage */}
            <div className="md:col-span-1">
              <Select value={formData.stage} onValueChange={(value) => handleInputChange('stage', value)}>
                <SelectTrigger className="h-14 rounded-2xl border-gray-200 text-lg">
                  <SelectValue placeholder="Select Stage" />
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

            {/* Ask Amount */}
            <div className="md:col-span-1">
              <Input
                placeholder="Type Ask Here"
                value={formData.ask}
                onChange={(e) => handleInputChange('ask', e.target.value)}
                className="h-14 rounded-2xl border-gray-200 text-lg placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Caption */}
          <div>
            <Textarea
              placeholder="Caption"
              value={formData.caption}
              onChange={(e) => handleInputChange('caption', e.target.value)}
              className="min-h-32 rounded-2xl border-gray-200 text-lg placeholder:text-gray-400 resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Create Button */}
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
      </DialogContent>
    </Dialog>
  );
};
