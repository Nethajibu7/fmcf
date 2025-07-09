
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter, ChevronDown, X } from 'lucide-react';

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

export const FilterSection: React.FC = () => {
  const [sortBy, setSortBy] = useState('Most Recent');
  const [filters, setFilters] = useState<FilterOption[]>([
    { id: 'ventures', label: 'Ventures', checked: false },
    { id: 'weather-updates', label: 'Venture weather updates', checked: false },
    { id: 'pitch-decks', label: 'Pitch deck slides', checked: false },
    { id: 'confessions', label: 'Venture confession', checked: false }
  ]);
  
  const [activeTags, setActiveTags] = useState<FilterTag[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleFilterChange = (filterId: string) => {
    setFilters(prev => 
      prev.map(filter => 
        filter.id === filterId 
          ? { ...filter, checked: !filter.checked }
          : filter
      )
    );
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
    <div className="w-full max-w-6xl mx-auto mb-8">
      {/* Main Filter Bar */}
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            {/* Filter Header */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gray-50 rounded-xl">
                  <Filter className="h-4 w-4 text-gray-600" />
                </div>
                <span className="font-semibold text-gray-900 text-sm tracking-wide uppercase">Filter</span>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-xl"
              >
                Advanced
                <ChevronDown className={`h-4 w-4 ml-1 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
              </Button>
            </div>

            {/* Sort and Actions */}
            <div className="flex items-center space-x-4">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40 bg-white border-gray-200 rounded-xl text-sm">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="bg-white border-gray-200 rounded-xl shadow-lg">
                  <SelectItem value="Most Recent">Most Recent</SelectItem>
                  <SelectItem value="Most Popular">Most Popular</SelectItem>
                  <SelectItem value="Oldest First">Oldest First</SelectItem>
                  <SelectItem value="Alphabetical">Alphabetical</SelectItem>
                </SelectContent>
              </Select>

              {(activeTags.length > 0 || filters.some(f => f.checked)) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-xl text-xs"
                >
                  Clear All
                </Button>
              )}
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
            </div>
          )}
        </CardContent>
      </Card>

      {/* Advanced Filter Panel */}
      {showAdvanced && (
        <Card className="mt-4 bg-white/90 backdrop-blur-sm border-0 shadow-lg rounded-2xl animate-fade-in">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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

              {/* Quick Filter Tags */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 text-sm">Quick Filters</h4>
                <div className="flex flex-wrap gap-2">
                  {presetTags.map((tag) => (
                    <button
                      key={tag.id}
                      onClick={() => addFilterTag(tag)}
                      disabled={activeTags.some(t => t.id === tag.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        activeTags.some(t => t.id === tag.id)
                          ? 'bg-blue-100 text-blue-600 cursor-not-allowed'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                      }`}
                    >
                      {tag.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 text-sm">Date Range</h4>
                <Select>
                  <SelectTrigger className="w-full bg-white border-gray-200 rounded-xl text-sm">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-200 rounded-xl shadow-lg">
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                    <SelectItem value="quarter">This Quarter</SelectItem>
                    <SelectItem value="year">This Year</SelectItem>
                    <SelectItem value="custom">Custom Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
