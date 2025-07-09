
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Filter, ChevronDown } from 'lucide-react';

interface FilterOption {
  id: string;
  label: string;
  checked: boolean;
}

export const FilterSection: React.FC = () => {
  const [sortBy, setSortBy] = useState('Most Recent');
  const [filters, setFilters] = useState<FilterOption[]>([
    { id: 'ventures', label: 'Ventures', checked: false },
    { id: 'weather-updates', label: 'Venture weather updates', checked: false },
    { id: 'pitch-decks', label: 'Pitch deck slides', checked: false },
    { id: 'confessions', label: 'Venture confession', checked: false }
  ]);

  const handleFilterChange = (filterId: string) => {
    setFilters(prev => 
      prev.map(filter => 
        filter.id === filterId 
          ? { ...filter, checked: !filter.checked }
          : filter
      )
    );
  };

  const handleSortChange = () => {
    const sortOptions = ['Most Recent', 'Most Popular', 'Oldest First'];
    const currentIndex = sortOptions.indexOf(sortBy);
    const nextIndex = (currentIndex + 1) % sortOptions.length;
    setSortBy(sortOptions[nextIndex]);
  };

  return (
    <div className="w-full max-w-4xl mx-auto mb-8">
      {/* Filter Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Filter className="h-5 w-5 text-gray-600" />
          <span className="font-semibold text-gray-900 text-sm tracking-wide uppercase">FILTER</span>
        </div>
        
        <button
          onClick={handleSortChange}
          className="flex items-center space-x-2 bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <span>{sortBy}</span>
          <ChevronDown className="h-4 w-4 text-gray-400" />
        </button>
      </div>

      {/* Filter Options */}
      <div className="space-y-3">
        {filters.map((filter) => (
          <Card
            key={filter.id}
            className="bg-gray-50/50 border-0 hover:bg-gray-100/50 transition-colors cursor-pointer rounded-2xl"
            onClick={() => handleFilterChange(filter.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-5 h-5 rounded border-2 border-gray-300 bg-white flex items-center justify-center">
                    {filter.checked && (
                      <div className="w-3 h-3 bg-blue-500 rounded-sm" />
                    )}
                  </div>
                </div>
                <span className="text-sm font-medium text-gray-700">
                  {filter.label}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
