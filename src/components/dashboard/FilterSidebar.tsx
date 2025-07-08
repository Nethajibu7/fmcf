
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const FilterSidebar: React.FC = () => {
  const [sortBy, setSortBy] = useState('Most Recent');
  const [filterOptions, setFilterOptions] = useState([
    { id: 'ventures', label: 'Ventures', checked: true },
    { id: 'weather-updates', label: 'Venture weather updates', checked: false },
    { id: 'pitch-deck', label: 'Pitch deck slides', checked: false },
    { id: 'confession', label: 'Venture confession', checked: false },
  ]);

  const handleFilterChange = (id: string, checked: boolean) => {
    setFilterOptions(prev => 
      prev.map(option => 
        option.id === id ? { ...option, checked } : option
      )
    );
  };

  return (
    <div className="p-6 h-fit">
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl">
        <CardContent className="p-6">
          {/* Filter Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="16" 
                height="16" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="text-gray-600"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
              </svg>
              <span className="font-semibold text-gray-900 text-sm tracking-wide">FILTER</span>
            </div>
            
            {/* Modern Sort Dropdown */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[140px] text-sm text-gray-600 border-gray-200 hover:bg-gray-50/80 transition-colors duration-200 rounded-lg h-8">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="bg-white/95 backdrop-blur-sm border-gray-200 shadow-lg rounded-lg">
                <SelectItem value="Most Recent" className="hover:bg-gray-50/80 transition-colors duration-200">
                  Most Recent
                </SelectItem>
                <SelectItem value="Most Popular" className="hover:bg-gray-50/80 transition-colors duration-200">
                  Most Popular
                </SelectItem>
                <SelectItem value="Most Relevant" className="hover:bg-gray-50/80 transition-colors duration-200">
                  Most Relevant
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Modern Filter Options */}
          <div className="space-y-5">
            {filterOptions.map((option) => (
              <div key={option.id} className="flex items-center space-x-4 group hover:bg-gray-50/50 rounded-lg p-2 -m-2 transition-all duration-200">
                <Checkbox
                  id={option.id}
                  checked={option.checked}
                  onCheckedChange={(checked) => handleFilterChange(option.id, !!checked)}
                  className="rounded-md border-2 border-gray-300 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 transition-all duration-200 h-5 w-5"
                />
                <label
                  htmlFor={option.id}
                  className="text-sm text-gray-700 cursor-pointer flex-1 group-hover:text-gray-900 transition-colors duration-200 font-medium"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </div>

          {/* Clear Filters Button */}
          <div className="mt-8 pt-6 border-t border-gray-200/60">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-50/80 transition-all duration-200 rounded-lg h-8 font-medium"
              onClick={() => setFilterOptions(prev => prev.map(option => ({ ...option, checked: false })))}
            >
              Clear all filters
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
