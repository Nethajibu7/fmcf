
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import InteractiveVentureCard from '@/components/venture/InteractiveVentureCard';

interface PitchdeckSlide {
  id: string;
  venture_name: string;
  logo_url?: string;
  category: string;
  description?: string;
  market_share: string;
  stage: string;
  ask: string;
  background_color: string;
  created_at: string;
}

const VentureDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [venture, setVenture] = useState<PitchdeckSlide | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVenture = async () => {
      if (!user || !id) return;

      try {
        const { data, error } = await supabase
          .from('pitchdeck_slides')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching venture:', error);
        } else {
          setVenture(data);
        }
      } catch (error) {
        console.error('Error fetching venture:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVenture();
  }, [user, id]);

  const handleSaveVenture = async (updatedVenture: any) => {
    if (!user || !id) return;

    try {
      const { error } = await supabase
        .from('pitchdeck_slides')
        .update({
          venture_name: updatedVenture.venture_name,
          category: updatedVenture.category,
          description: updatedVenture.description,
        })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error updating venture:', error);
      } else {
        console.log('Venture updated successfully');
        // Update local state
        setVenture(prev => prev ? { ...prev, ...updatedVenture } : null);
      }
    } catch (error) {
      console.error('Error updating venture:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading venture details...</p>
        </div>
      </div>
    );
  }

  if (!venture) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Venture not found</h2>
          <p className="text-gray-600 mb-4">The venture you're looking for doesn't exist or you don't have access to it.</p>
          <Button onClick={() => navigate('/ventures')} className="bg-blue-600 hover:bg-blue-700">
            Back to Ventures
          </Button>
        </div>
      </div>
    );
  }

  // Transform venture data for the interactive card
  const ventureData = {
    venture_name: venture.venture_name,
    category: venture.category,
    description: venture.description || 'Smart Roots. Stronger Harvests.',
    logo_url: venture.logo_url,
    fundraising_text: 'Raising $5M\nSeries A to\nscale ops and\nenhance AI\ncapabilities.',
    amount_raised: '$2.1M',
    problem: 'Small to mid-sized farms struggle with unpredictable yields due to outdated practices, limited data, and climate variability.',
    solution: 'Agroptima offers an AI-powered crop management platform that combines satellite imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient cycles, and pest control—reducing waste and increasing yields by up to 30%.'
  };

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
        {/* Back button overlay */}
        <div className="absolute top-6 left-6 z-30 lg:left-70">
          <Button
            onClick={() => navigate('/ventures')}
            variant="ghost"
            className="text-white hover:bg-white/20 border border-white/30 backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        <InteractiveVentureCard 
          venture={ventureData} 
          onSave={handleSaveVenture}
        />
      </div>
    </div>
  );
};

export default VentureDetail;
