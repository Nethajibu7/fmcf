
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter, ChevronDown, X, Clock } from 'lucide-react';

interface FilterOption {
  id: string;
  label: string;
  checked: boolean;
}

interface FilterTag {
  id: string;
  label: string;
  type: 'venture' | 'status' | 'date';
}

interface FilterSectionProps {
  onFilterChange?: (activeFilters: string[]) => void;
}

export const FilterSection: React.FC<FilterSectionProps> = ({ onFilterChange }) => {
  const [sortBy, setSortBy] = useState('Most Recent');
  const [filters, setFilters] = useState<FilterOption[]>([
    { id: 'ventures', label: 'Ventures', checked: false },
    { id: 'confessions', label: 'Confessions', checked: false },
    { id: 'pitch-decks', label: 'Pitch deck slides', checked: false },
    { id: 'weather-updates', label: 'Progress Updates', checked: false }
  ]);
  
  const [activeTags, setActiveTags] = useState<FilterTag[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleFilterChange = (filterId: string) => {
    const updatedFilters = filters.map(filter => 
      filter.id === filterId 
        ? { ...filter, checked: !filter.checked }
        : filter
    );
    
    setFilters(updatedFilters);
    
    // Get active filter IDs and notify parent
    const activeFilterIds = updatedFilters
      .filter(filter => filter.checked)
      .map(filter => filter.id);
    
    onFilterChange?.(activeFilterIds);
  };

  const addFilterTag = (tag: FilterTag) => {
    if (!activeTags.find(t => t.id === tag.id)) {
      setActiveTags(prev => [...prev, tag]);
    }
  };

  const removeFilterTag = (tagId: string) => {
    setActiveTags(prev => prev.filter(tag => tag.id !== tagId));
  };

  const clearAllFilters = () => {
    setFilters(prev => prev.map(f => ({ ...f, checked: false })));
    setActiveTags([]);
    setSortBy('Most Recent');
    onFilterChange?.([]);
  };

  const presetTags: FilterTag[] = [
    { id: 'early-stage', label: 'Early Stage', type: 'venture' },
    { id: 'growth-stage', label: 'Growth Stage', type: 'venture' },
    { id: 'active', label: 'Active', type: 'status' },
    { id: 'seeking-funding', label: 'Seeking Funding', type: 'status' },
    { id: 'this-week', label: 'This Week', type: 'date' },
    { id: 'this-month', label: 'This Month', type: 'date' }
  ];

  return (
    <div className="w-full">
      {/* Main Horizontal Filter Bar - Pill Style */}
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl">
        <CardContent className="p-6">
          {/* Filter Pills Layout */}
          <div className="flex flex-wrap items-center gap-3">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => handleFilterChange(filter.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-all duration-200 ${
                  filter.checked 
                    ? 'bg-blue-50 border-blue-200 text-blue-700' 
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100 hover:border-gray-300'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span className="text-sm font-medium">{filter.label}</span>
              </button>
            ))}
            
            {/* Sort Dropdown */}
            <div className="ml-auto flex items-center space-x-3">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40 bg-white border-gray-200 rounded-full text-sm h-10">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="bg-white border-gray-200 rounded-xl shadow-lg">
                  <SelectItem value="Most Recent">Most Recent</SelectItem>
                  <SelectItem value="Most Popular">Most Popular</SelectItem>
                  <SelectItem value="Oldest First">Oldest First</SelectItem>
                  <SelectItem value="Alphabetical">Alphabetical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filter Tags */}
          {activeTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
              {activeTags.map((tag) => (
                <div
                  key={tag.id}
                  className="flex items-center space-x-2 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-xs font-medium"
                >
                  <span>{tag.label}</span>
                  <button
                    onClick={() => removeFilterTag(tag.id)}
                    className="hover:bg-blue-100 rounded-full p-0.5 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Clear All
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Advanced Filter Panel */}
      {showAdvanced && (
        <Card className="mt-4 bg-white/90 backdrop-blur-sm border-0 shadow-lg rounded-2xl animate-fade-in">
          <CardContent className="p-6">
            <div className="grid grid-cols-1">
              {/* Content Type Filters */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 text-sm">Content Type</h4>
                <div className="space-y-2">
                  {filters.map((filter) => (
                    <label
                      key={filter.id}
                      className="flex items-center space-x-3 cursor-pointer group"
                    >
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={filter.checked}
                          onChange={() => handleFilterChange(filter.id)}
                          className="sr-only"
                        />
                        <div className={`w-4 h-4 rounded border-2 transition-all ${
                          filter.checked 
                            ? 'bg-blue-500 border-blue-500' 
                            : 'border-gray-300 group-hover:border-blue-300'
                        }`}>
                          {filter.checked && (
                            <div className="w-2 h-2 bg-white rounded-sm absolute top-0.5 left-0.5" />
                          )}
                        </div>
                      </div>
                      <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                        {filter.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
