import React from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Filter, TableOfContents, History, Hourglass, FileUser } from 'lucide-react';

interface ConnectionsFiltersProps {
  activeFilter: 'all' | 'recent' | 'requested' | 'recommended';
  onFilterChange: (filter: 'all' | 'recent' | 'requested' | 'recommended') => void;
}

export const ConnectionsFilters: React.FC<ConnectionsFiltersProps> = ({
  activeFilter,
  onFilterChange
}) => {
  return (
    <div className="flex items-center justify-between mb-8">
      <Tabs value={activeFilter} onValueChange={(value) => onFilterChange(value as any)} className="w-full">
        <div className="flex items-center justify-between">
          <TabsList className="grid w-auto grid-cols-4 bg-[#EDECEC] border border-gray-200 h-12 p-1 rounded-xl shadow-sm">
            
            <TabsTrigger 
              value="all" 
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-white-900 data-[state=active]:text-white data-[state=active]:shadow-sm transition-all duration-200"
            >
              <TableOfContents className="w-4 h-4" />
              All
            </TabsTrigger>
            
            <TabsTrigger 
              value="recent" 
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-gray-900 data-[state=active]:text-white data-[state=active]:shadow-sm transition-all duration-200"
            >
              <History className="w-4 h-4" />
              Recent
            </TabsTrigger>
            
            <TabsTrigger 
              value="requested" 
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-gray-900 data-[state=active]:text-white data-[state=active]:shadow-sm transition-all duration-200"
            >
              <Hourglass className="w-4 h-4" />
              Requested
            </TabsTrigger>
            
            <TabsTrigger 
              value="recommended" 
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-gray-900 data-[state=active]:text-white data-[state=active]:shadow-sm transition-all duration-200"
            >
              <FileUser className="w-4 h-4" />
              Recommended
            </TabsTrigger>
          </TabsList>
          
          <Button variant="outline" className="flex items-center gap-2 h-12 px-6 bg-white border-gray-200 rounded-xl shadow-sm hover:bg-gray-50 transition-all duration-200">
            <Filter className="w-4 h-4" />
            <span className="font-medium">FILTER</span>
          </Button>
        </div>
      </Tabs>
    </div>
  );
};
