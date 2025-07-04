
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
import { Upload, X } from 'lucide-react';

interface PitchdeckSlideModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const colorSwatches = [
  '#4F46E5', // Blue
  '#7C3AED', // Purple
  '#1F2937', // Dark Gray
  '#1E40AF', // Navy
  '#312E81', // Dark Purple
];

export const PitchdeckSlideModal: React.FC<PitchdeckSlideModalProps> = ({
  open,
  onOpenChange,
}) => {
  const [selectedColor, setSelectedColor] = useState(colorSwatches[0]);
  const [customColor, setCustomColor] = useState('#FF0000');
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
      setFormData(prev => ({
        ...prev,
        logo: file
      }));
    }
  };

  const handleCreateSlide = () => {
    console.log('Creating slide with data:', formData, 'Color:', selectedColor);
    // Handle slide creation logic here
    onOpenChange(false);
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
            {/* <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="h-8 w-8 rounded-full hover:bg-gray-100"
            >
              <X className="h-5 w-5" />
            </Button> */}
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
            {/* <div className="relative">
              <input
                type="color"
                value={customColor}
                onChange={(e) => {
                  setCustomColor(e.target.value);
                  setSelectedColor(e.target.value);
                }}
                className="w-12 h-12 rounded-2xl border-0 cursor-pointer opacity-0 absolute inset-0"
              /> */}
            <div className="relative w-12 h-12">
  {/* Hidden color input */}
  <input
    type="color"
    value={customColor}
    onChange={(e) => {
      setCustomColor(e.target.value);
      setSelectedColor(e.target.value);
    }}
    className="w-12 h-12 rounded-2xl border-0 cursor-pointer opacity-0 absolute inset-0 z-10"
  />

  {/* Visible SVG icon */}
  <div className="absolute inset-0 pointer-events-none z-0">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none">
      <g clipPath="url(#clip0_575_13957)">
        <mask id="mask0_575_13957" style={{ maskType: "luminance" }} maskUnits="userSpaceOnUse" x="0" y="0" width="80" height="80">
          <path d="M79.9964 0H0.00390625V80H79.9964V0Z" fill="white"/>
        </mask>
        <g mask="url(#mask0_575_13957)">
          <!-- ⬇️ Insert the full SVG paths here (very long, so trimmed here for brevity) -->
        </g>
      </g>
      <defs>
        <clipPath id="clip0_575_13957">
          <rect width="79.9925" height="80" fill="white" transform="translate(0.00390625)" />
        </clipPath>
      </defs>
    </svg>
  </div>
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
                  accept="image/*"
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
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
            >
              Create Slide
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
