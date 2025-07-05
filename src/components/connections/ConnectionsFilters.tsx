
import React from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ConnectionsFiltersProps {
  activeFilter: 'all' | 'recent' | 'requested' | 'recommended';
  onFilterChange: (filter: 'all' | 'recent' | 'requested' | 'recommended') => void;
}

export const ConnectionsFilters: React.FC<ConnectionsFiltersProps> = ({
  activeFilter,
  onFilterChange
}) => {
  return (
    <div className="flex items-center justify-between">
      <Tabs value={activeFilter} onValueChange={(value) => onFilterChange(value as any)}>
        <TabsList className="grid w-auto grid-cols-4 bg-gray-100">
          <TabsTrigger value="all" className="px-6">
            All
          </TabsTrigger>
          <TabsTrigger value="recent" className="px-6">
            Recent
          </TabsTrigger>
          <TabsTrigger value="requested" className="px-6">
            Requested
          </TabsTrigger>
          <TabsTrigger value="recommended" className="px-6">
            Recommended
          </TabsTrigger>
        </TabsList>
      </Tabs>
      
      <Button variant="outline" className="flex items-center space-x-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
        </svg>
        <span>FILTER</span>
      </Button>
    </div>
  );
};
