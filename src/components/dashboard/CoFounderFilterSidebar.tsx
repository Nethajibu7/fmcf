
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Filter, ChevronDown } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

export const CoFounderFilterSidebar: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(true);

  const filterOptions = [
    { id: 'ventures', label: 'Ventures', checked: true },
    { id: 'weather-updates', label: 'Venture weather updates', checked: false },
    { id: 'pitch-deck', label: 'Pitch deck slides', checked: false },
    { id: 'confession', label: 'Venture confession', checked: false },
  ];

  return (
    <div className="w-64 bg-white border-l border-gray-200 p-6">
      {/* Share venture confession card */}
      <Card className="border border-gray-200 shadow-sm mb-6 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm mb-1">Share venture confession</h3>
              <p className="text-xs text-gray-600">Reveal honest venture reflections</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filter section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-600" />
            <span className="font-medium text-gray-900 text-sm">FILTER</span>
          </div>
          <div className="flex items-center space-x-2">
            <select className="text-sm text-gray-700 bg-transparent border-none outline-none cursor-pointer">
              <option>Most Recent</option>
              <option>Most Popular</option>
              <option>Most Relevant</option>
            </select>
            <ChevronDown className="h-4 w-4 text-gray-600" />
          </div>
        </div>

        {/* Filter options */}
        <div className="space-y-3">
          {filterOptions.map((option) => (
            <div key={option.id} className="flex items-center space-x-3 py-2 px-3 rounded-lg hover:bg-gray-50 transition-colors">
              <Checkbox
                id={option.id}
                checked={option.checked}
                className="rounded-full w-5 h-5 border-2 border-gray-300 data-[state=checked]:bg-gray-600 data-[state=checked]:border-gray-600"
              />
              <label
                htmlFor={option.id}
                className="text-sm text-gray-700 cursor-pointer flex-1 font-medium"
              >
                {option.label}
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
