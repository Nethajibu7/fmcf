
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { VentureBanner } from '@/components/venture/VentureBanner';
import { ConnectionsFilters } from '@/components/connections/ConnectionsFilters';
import { Card, CardContent } from '@/components/ui/card';
import UserProfileDropdown from '@/components/dashboard/UserProfileDropdown';

interface Venture {
  id: string;
  venture_name: string;
  category: string;
  description: string;
  logo_url?: string;
  market_share: string;
  stage: string;
  ask: string;
  background_color: string;
  created_at: string;
}

const Ventures: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ventures, setVentures] = useState<Venture[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'recent' | 'requested' | 'recommended'>('all');

  useEffect(() => {
    const fetchVentures = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('pitchdeck_slides')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching ventures:', error);
        } else {
          setVentures(data || []);
        }
      } catch (error) {
        console.error('Error fetching ventures:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVentures();
  }, [user]);

  const handleEditVenture = (ventureId: string) => {
    navigate(`/ventures/${ventureId}`);
  };

  const handleBackToVentures = () => {
    // This could navigate to a different page or just stay on ventures page
    console.log('Back button clicked');
  };

  // Sample venture data for the banner (using first venture or default)
  const bannerVenture = ventures.length > 0 ? {
    ...ventures[0],
    amount_raised: '$2.1M',
    fundraising_text: 'Raising $5M\nSeries A to\nscale ops and\nenhance AI\ncapabilities.'
  } : {
    id: 'sample',
    venture_name: 'Agroptima',
    category: 'Agritech',
    description: 'Smart Roots. Stronger Harvests.',
    amount_raised: '$2.1M',
    fundraising_text: 'Raising $5M\nSeries A to\nscale ops and\nenhance AI\ncapabilities.'
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ventures...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        <DashboardHeader />
        
        {/* Banner Section */}
        <div className="bg-gray-50">
          <div className="mx-6 mt-6">
            <VentureBanner 
              venture={bannerVenture}
              isEditMode={false}
              onEdit={() => handleEditVenture(bannerVenture.id)}
              onBack={handleBackToVentures}
              onInputChange={() => {}} // Empty function since we're not in edit mode
            />
          </div>
        </div>

        {/* Filters Section */}
        <div className="px-6 mt-6">
          <ConnectionsFilters 
            activeFilter={activeFilter} 
            onFilterChange={setActiveFilter}
          />
        </div>

        {/* Content Area */}
        <div className="p-6">
          {ventures.length === 0 ? (
            <Card className="bg-white rounded-2xl shadow-sm border-0">
              <CardContent className="p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m0 0h2M7 3h10" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No ventures yet</h3>
                <p className="text-gray-600">Create your first venture to get started with your portfolio.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ventures.map((venture) => (
                <Card 
                  key={venture.id} 
                  className="bg-white rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300 cursor-pointer"
                  onClick={() => handleEditVenture(venture.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                        {venture.logo_url ? (
                          <img 
                            src={venture.logo_url} 
                            alt={venture.venture_name}
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <span className="text-gray-400 text-lg font-semibold">
                            {venture.venture_name.charAt(0)}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        {venture.stage}
                      </span>
                    </div>
                    
                    <h3 className="font-semibold text-gray-900 mb-2">{venture.venture_name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{venture.category}</p>
                    <p className="text-xs text-gray-500 line-clamp-2">{venture.description}</p>
                    
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <span className="text-xs text-gray-500">Ask: {venture.ask}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sticky User Profile Dropdown */}
      <div className="fixed bottom-4 left-4 z-50 animate-fade-in">
        <div className="w-64">
          <UserProfileDropdown />
        </div>
      </div>
    </div>
  );
};

export default Ventures;
