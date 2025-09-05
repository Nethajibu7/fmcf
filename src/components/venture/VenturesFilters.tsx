import React from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Filter,
  TableOfContents,
  Briefcase ,
  Hourglass,
  FileUser,
} from 'lucide-react';

interface VenturesFiltersProps {
  activeFilter: 'all' | 'recent' | 'requested' | 'recommended';
  onFilterChange: (filter: 'all' | 'recent' | 'requested' | 'recommended') => void;
  hideFilter?: boolean;
}

export const VenturesFilters: React.FC<VenturesFiltersProps> = ({
  activeFilter,
  onFilterChange,
  hideFilter = false,
}) => {
  return (
    <div className="flex items-center justify-between mb-8">
      <Tabs
        value={activeFilter}
        onValueChange={(value) => onFilterChange(value as any)}
        className="w-full"
      >
        <div className="flex items-center justify-between w-full">
          <TabsList className="grid w-auto grid-cols-4 bg-[#EDECEC] border border-gray-200 h-12 p-1 rounded-xl shadow-sm">
            
            <TabsTrigger 
              value="all" 
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm transition-all duration-200"
            >
              <TableOfContents className="w-4 h-4" />
              All
            </TabsTrigger>

            <TabsTrigger 
              value="recent" 
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm transition-all duration-200"
            >
              <Briefcase  className="w-4 h-4" />
              My Ventures
            </TabsTrigger>

            <TabsTrigger 
              value="requested" 
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm transition-all duration-200"
            >
              <Hourglass className="w-4 h-4" />
              Requested
            </TabsTrigger>

            <TabsTrigger 
              value="recommended" 
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm transition-all duration-200"
            >
              <FileUser className="w-4 h-4" />
              Recommended
            </TabsTrigger>

          </TabsList>

          {/* Filter Button with Dropdown */}
          {!hideFilter && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="flex items-center gap-2 h-12 px-6 bg-white border-gray-200 rounded-xl shadow-sm hover:bg-gray-50 transition-all duration-200"
              >
                <Filter className="w-4 h-4" />
                <span className="font-medium">FILTER</span>
              </Button>
            </PopoverTrigger>

            <PopoverContent className="w-52 p-4 rounded-xl shadow-lg space-y-3">
              <div className="flex items-center gap-2">
                <Checkbox id="technology" />
                <label htmlFor="technology" className="text-sm font-medium">
                  Technology
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="healthcare" />
                <label htmlFor="healthcare" className="text-sm font-medium">
                  Healthcare
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="fintech" />
                <label htmlFor="fintech" className="text-sm font-medium">
                  Fintech
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="ecommerce" />
                <label htmlFor="ecommerce" className="text-sm font-medium">
                  E-commerce
                </label>
              </div>
            </PopoverContent>
          </Popover>
          )}
        </div>
      </Tabs>
    </div>
  );
};