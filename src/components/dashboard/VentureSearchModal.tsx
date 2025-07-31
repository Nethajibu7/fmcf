import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, ChevronDown } from 'lucide-react';

interface VentureSearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const VentureSearchModal: React.FC<VentureSearchModalProps> = ({
  open,
  onOpenChange,
}) => {
  const [formData, setFormData] = useState({
    category: '',
    stage: '',
    location: '',
    funding: ''
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = () => {
    console.log('Searching with filters:', formData);
    // Add search logic here
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
            className="mx-auto bg-white rounded-3xl border-0 shadow-2xl p-0 overflow-hidden"
            style={{ maxWidth: '40%' }}
          >
        {/* Header */}
        <div className="relative px-8 pt-8 pb-6">
          <DialogTitle className="text-2xl font-bold text-gray-900 text-left">
            Find your venture
          </DialogTitle>
          {/* <button
            onClick={() => onOpenChange(false)}
            className="absolute top-8 right-8 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button> */}
        </div>

        {/* Form Content */}
        <div className="px-8 pb-8 space-y-4">

          {/* Category Field with Dropdown Icon */}
          <div className="relative">
            <Select onValueChange={(value) => handleInputChange('category', value)}>
              <SelectTrigger className="w-full h-14 bg-gray-70 border border-block-500 rounded-2xl px-4 text-left text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-block-500 focus:border-transparent">
                <SelectValue placeholder="Stage of Investment" />
                {/* <ChevronDown className="h-5 w-5 text-gray-400" /> */}
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                <SelectItem value="technology">Idea</SelectItem>
                <SelectItem value="healthcare">MVP</SelectItem>
                <SelectItem value="finance">Early Revenue</SelectItem>
                <SelectItem value="education">Scaling / D2C</SelectItem>
                <SelectItem value="ecommerce">Growth (Series A+)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          
          {/* Category Field with Dropdown Icon */}
          <div className="relative">
            <Select onValueChange={(value) => handleInputChange('category', value)}>
              <SelectTrigger className="w-full h-14 bg-gray-70 border border-block-500 rounded-2xl px-4 text-left text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-block-500 focus:border-transparent">
                <SelectValue placeholder="Preferred Industries" />
                {/* <ChevronDown className="h-5 w-5 text-gray-400" /> */}
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                <SelectItem value="technology">Health & Wellness</SelectItem>
                <SelectItem value="healthcare">Fintech</SelectItem>
                <SelectItem value="finance">AI / Machine Learning</SelectItem>
                <SelectItem value="education">E-commerce / D2C</SelectItem>
                <SelectItem value="ecommerce">Edtech (Education Technology) (Series A+)</SelectItem>
                <SelectItem value="ecommerce">SaaS (Software as a Service)</SelectItem>
                <SelectItem value="ecommerce">Sustainability / Climate Tech</SelectItem>
              </SelectContent>
            </Select>
          </div>

                    {/* Category Field with Dropdown Icon */}
          <div className="relative">
            <Select onValueChange={(value) => handleInputChange('category', value)}>
              <SelectTrigger className="w-full h-14 bg-gray-70 border border-block-500 rounded-2xl px-4 text-left text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-block-500 focus:border-transparent">
                <SelectValue placeholder="Preferred Founder Types" />
                {/* <ChevronDown className="h-5 w-5 text-gray-400" /> */}
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                <SelectItem value="technology">Solo founder</SelectItem>
                <SelectItem value="healthcare">Technical founder</SelectItem>
                <SelectItem value="finance">Domain expert</SelectItem>
                <SelectItem value="education">Team already formed</SelectItem>
                <SelectItem value="ecommerce">Open to all</SelectItem>
              </SelectContent>
            </Select>
          </div>


                    {/* Category Field with Dropdown Icon */}
          <div className="relative">
            <Select onValueChange={(value) => handleInputChange('category', value)}>
              <SelectTrigger className="w-full h-14 bg-gray-70 border border-block-500 rounded-2xl px-4 text-left text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-block-500 focus:border-transparent">
                <SelectValue placeholder="Equity Stake Preference" />
                {/* <ChevronDown className="h-5 w-5 text-gray-400" /> */}
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                <SelectItem value="technology">1–5%</SelectItem>
                <SelectItem value="healthcare">5–10%</SelectItem>
                <SelectItem value="finance">10–25%</SelectItem>
                <SelectItem value="education">Flexible</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Location Field */}
          <Input
            placeholder="Category"
            value={formData.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
            className="w-full h-14 bg-gray-50 border border-gray-200 rounded-2xl px-4 text-gray-900 font-medium placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />

          {/* Funding Field */}
          <Input
            placeholder="Category"
            value={formData.funding}
            onChange={(e) => handleInputChange('funding', e.target.value)}
            className="w-full h-14 bg-gray-50 border border-gray-200 rounded-2xl px-4 text-gray-900 font-medium placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />

          {/* Search Button */}
          <div className="flex justify-end pt-4">
            <Button
              onClick={handleSearch}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold px-8 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              Search
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};