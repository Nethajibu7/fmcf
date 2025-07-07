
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
    <div className="w-64 bg-gray-50 border-l border-gray-200 p-4">
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-600" />
              <span className="font-medium text-gray-900 text-sm">FILTER</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 h-auto"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </Button>
          </div>

          {isExpanded && (
            <div className="space-y-3">
              {filterOptions.map((option) => (
                <div key={option.id} className="flex items-center space-x-3">
                  <Checkbox
                    id={option.id}
                    checked={option.checked}
                    className="rounded-sm"
                  />
                  <label
                    htmlFor={option.id}
                    className="text-sm text-gray-700 cursor-pointer flex-1"
                  >
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-gray-200">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs text-gray-600 hover:bg-gray-50"
            >
              Clear all filters
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
