
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Filter, ChevronDown } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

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
    <div className="w-80 p-6 h-fit">
      <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl">
        <CardContent className="p-6">
          {/* Filter Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-600" />
              <span className="font-semibold text-gray-900 text-sm tracking-wide">FILTER</span>
            </div>
            
            {/* Sort Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  className="text-sm text-gray-600 border-gray-200 hover:bg-gray-50/80 transition-colors duration-200 rounded-lg px-3 py-2"
                >
                  {sortBy}
                  <ChevronDown className="w-4 h-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white/95 backdrop-blur-sm border-gray-200 shadow-lg rounded-lg">
                <DropdownMenuItem 
                  onClick={() => setSortBy('Most Recent')}
                  className="hover:bg-gray-50/80 transition-colors duration-200"
                >
                  Most Recent
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setSortBy('Most Popular')}
                  className="hover:bg-gray-50/80 transition-colors duration-200"
                >
                  Most Popular
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setSortBy('Most Relevant')}
                  className="hover:bg-gray-50/80 transition-colors duration-200"
                >
                  Most Relevant
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Filter Options */}
          <div className="space-y-4">
            {filterOptions.map((option) => (
              <div key={option.id} className="flex items-center space-x-3 group">
                <Checkbox
                  id={option.id}
                  checked={option.checked}
                  onCheckedChange={(checked) => handleFilterChange(option.id, !!checked)}
                  className="rounded-sm border-gray-300 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 transition-colors duration-200"
                />
                <label
                  htmlFor={option.id}
                  className="text-sm text-gray-700 cursor-pointer flex-1 group-hover:text-gray-900 transition-colors duration-200"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </div>

          {/* Clear Filters Button */}
          <div className="mt-8 pt-4 border-t border-gray-200/50">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-50/80 transition-all duration-200 rounded-lg"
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
