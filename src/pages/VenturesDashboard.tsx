import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';
import { ConnectionsFilters } from '@/components/connections/ConnectionsFilters';
import { DetailedVentureView } from '@/components/venture/DetailedVentureView';
import { Plus } from 'lucide-react';
import { slugify } from '@/utils/slugify';

interface PitchdeckSlide {
  id: string;
  venture_name: string;
  logo_url?: string;
  category: string;
  description?: string;
  stage: string;
  created_at: string;
}

const VenturesDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ventures, setVentures] = useState<PitchdeckSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'recent' | 'requested' | 'recommended'>('all');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedVenture, setSelectedVenture] = useState<any>(null);
  const [showDetailedView, setShowDetailedView] = useState(false);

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

  const handleViewVenture = (venture: any) => {
    const ventureSlug = slugify(venture.venture_name || 'untitled-venture');
    navigate(`/founder-dashboard/ventures/view-venture/${ventureSlug}`);
  };

  const handleBackToVentures = () => {
    setShowDetailedView(false);
    setSelectedVenture(null);
  };

  const handleCreateVenture = () => {
    setCreateModalOpen(true);
  };

  const handleVentureCreated = () => {
    // Refresh the ventures list after creating a new one
    if (user) {
      const fetchVentures = async () => {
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
        }
      };
      fetchVentures();
    }
  };


  if (loading) {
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
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading ventures...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showDetailedView && selectedVenture) {
    return <DetailedVentureView venture={selectedVenture} onBack={handleBackToVentures} />;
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
        
        <div className="p-6">
          {/* Filters Section */}
          <ConnectionsFilters 
            activeFilter={activeFilter} 
            onFilterChange={setActiveFilter}
          />
          
          {ventures.length === 0 ? (
            <div className="grid grid-cols-1 gap-6 mt-6">
              {/* Create New Venture Card - Single card when no ventures */}
              <Card 
                className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-dashed border-blue-200 max-w-md mx-auto"
                onClick={handleCreateVenture}
              >
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-600 transition-colors duration-300">
                    <Plus className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Create Your First Venture</h3>
                  <p className="text-gray-600 mb-4">Start building your venture portfolio by creating your first pitch deck slide.</p>
                  <div className="text-blue-600 font-semibold group-hover:text-blue-700 transition-colors duration-300">
                    Get Started →
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {/* Create New Venture Card */}
              <Card 
                className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl content-center shadow-sm border-0 hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-dashed border-blue-200"
                onClick={handleCreateVenture}
              >
                <CardContent className="p-8 text-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-600 transition-colors duration-300">
                    <Plus className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-blue-600 font-semibold group-hover:text-blue-700 transition-colors duration-300">Create New Venture</p>
                </CardContent>
              </Card>

              {/* Existing Venture Cards */}
              {ventures.map((venture) => (
                <Card key={venture.id} className="bg-white rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-0">
                    {/* Card Header with Logo */}
                 
                    <div className="relative w-full h-48 bg-gradient-to-b from-white/10 to-white/5 relative overflow-hidden rounded-t-[15px] flex items-center justify-center">
                      {venture.logo_url ? (
                        <img 
                          src={venture.logo_url} 
                          alt={venture.venture_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center">
                          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                            <span className="text-white text-xl font-bold">
                              {venture.venture_name.charAt(0)}
                            </span>
                          </div>
                          <div className="text-white/80 text-sm font-medium">
                            {venture.venture_name}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Card Content */}
                    <div className="p-6">
                      <div>
                         <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                          {venture.stage}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-900 text-lg">
                          {venture.venture_name}
                        </h3>
                      </div>
                      
                      {/* <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {venture.description || 'No description available'}
                      </p> */}
                      
                      <Button 
                        onClick={() => handleViewVenture(venture)}
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg py-3 font-medium"
                      >
                        View Venture
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Venture Modal */}
      <CreateVentureModal 
        open={createModalOpen} 
        onOpenChange={setCreateModalOpen}
        onVentureCreated={handleVentureCreated}
        hidePitchDeckSlide={true}
      />
    </div>
  );
};

export default VenturesDashboard;
