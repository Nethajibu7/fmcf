
import React from 'react';
import { InvestorSidebar } from '@/components/investor/InvestorSidebar';
import { InvestorHeader } from '@/components/investor/InvestorHeader';
import { InvestorFilterSidebar } from '@/components/investor/InvestorFilterSidebar';
import { VentureOpportunityCard } from '@/components/investor/VentureOpportunityCard';
import { InvestorPostCard } from '@/components/investor/InvestorPostCard';
import { MobileInvestorDashboard } from '@/components/investor/MobileInvestorDashboard';
import { Card, CardContent } from '@/components/ui/card';
import { Search, TrendingUp, MessageSquare, FileText } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

const InvestorDashboard: React.FC = () => {
  const isMobile = useIsMobile();

  // Use mobile layout on small screens
  if (isMobile) {
    return <MobileInvestorDashboard />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <InvestorSidebar />
      
      <div className="flex-1 flex flex-col">
        <InvestorHeader userName="Dave King" />
        
        <div className="flex flex-1">
          <main className="flex-1 p-6 overflow-y-auto">
            {/* Action Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-blue-100 rounded-xl group-hover:bg-blue-200 transition-colors">
                      <Search className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Browse Investment Opportunities</h3>
                      <p className="text-sm text-gray-600">Look for potential ventures</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-purple-100 rounded-xl group-hover:bg-purple-200 transition-colors">
                      <MessageSquare className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Share venture confession</h3>
                      <p className="text-sm text-gray-600">Reveal honest venture reflections</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-green-100 rounded-xl group-hover:bg-green-200 transition-colors">
                      <FileText className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Create Portfolio Updates</h3>
                      <p className="text-sm text-gray-600">Reveal honest venture reflections</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filter Section */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-gray-600" />
                  <span className="font-medium text-gray-900 text-sm">FILTER</span>
                </div>
                <select className="text-sm border border-gray-300 rounded-md px-3 py-2 bg-white">
                  <option>Most Recent</option>
                  <option>Most Popular</option>
                  <option>Most Relevant</option>
                </select>
              </div>
            </div>

            {/* Venture Cards - Horizontal Scroll */}
            <div className="mb-8">
              <div className="flex space-x-6 overflow-x-auto pb-4">
                <VentureOpportunityCard variant="blue" />
                <VentureOpportunityCard variant="dark" />
                <VentureOpportunityCard variant="purple" />
                <VentureOpportunityCard variant="blue" />
              </div>
            </div>

            {/* User Post Section */}
            <InvestorPostCard />
          </main>

          <InvestorFilterSidebar />
        </div>
      </div>
    </div>
  );
};

export default InvestorDashboard;
