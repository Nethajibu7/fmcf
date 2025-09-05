import React from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Menu,
  Briefcase,
  Hourglass,
  FileText
} from 'lucide-react';

interface VenturesTabsProps {
  activeTab: 'all' | 'my-ventures' | 'requested' | 'recommended';
  onTabChange: (tab: 'all' | 'my-ventures' | 'requested' | 'recommended') => void;
}

export const VenturesTabs: React.FC<VenturesTabsProps> = ({
  activeTab,
  onTabChange,
}) => {
  return (
    <div className="mb-6">
      <Tabs
        value={activeTab}
        onValueChange={(value) => onTabChange(value as any)}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-4 bg-[#F5F5F5] border border-gray-200 h-14 p-1 rounded-xl">
          <TabsTrigger 
            value="all" 
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm transition-all duration-200 text-gray-600"
          >
            <Menu className="w-4 h-4" />
            All
          </TabsTrigger>

          <TabsTrigger 
            value="my-ventures" 
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm transition-all duration-200 text-gray-600"
          >
            <Briefcase className="w-4 h-4" />
            My Ventures
          </TabsTrigger>

          <TabsTrigger 
            value="requested" 
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm transition-all duration-200 text-gray-600"
          >
            <Hourglass className="w-4 h-4" />
            Requested
          </TabsTrigger>

          <TabsTrigger 
            value="recommended" 
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm transition-all duration-200 text-gray-600"
          >
            <FileText className="w-4 h-4" />
            Recommended
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
};