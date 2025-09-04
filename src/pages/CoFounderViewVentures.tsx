import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Building, Users, MapPin, DollarSign } from 'lucide-react';
import UserProfileDropdown from '@/components/dashboard/UserProfileDropdown';

interface VentureDetail {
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
  user_id: string;
  equity_range?: string;
}

const CoFounderViewVentures: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [venture, setVenture] = useState<VentureDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVenture = async () => {
      if (!id || !user) return;

      try {
        const { data, error } = await supabase
          .from('pitchdeck_slides')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          console.error('Error fetching venture:', error);
          return;
        }

        setVenture(data);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVenture();
  }, [id, user]);

  const handleBackToVentures = () => {
    navigate('/cofounder/ventures');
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
          <p className="text-gray-600 mb-4">The venture you're looking for doesn't exist.</p>
          <Button onClick={handleBackToVentures}>Back to Ventures</Button>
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
        
        {/* Content Area */}
        <div className="p-6">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={handleBackToVentures}
            className="mb-6 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Ventures
          </Button>

          {/* Venture Header */}
          <Card className="bg-white rounded-2xl shadow-sm border-0 mb-6">
            <CardContent className="p-8">
              <div className="flex items-start space-x-6">
                <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                  {venture.logo_url ? (
                    <img 
                      src={venture.logo_url} 
                      alt={venture.venture_name}
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  ) : (
                    <span className="text-gray-400 text-2xl font-semibold">
                      {venture.venture_name.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900 mb-2">{venture.venture_name}</h1>
                      <p className="text-lg text-gray-600">{venture.category}</p>
                    </div>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                      {venture.stage}
                    </Badge>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{venture.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Venture Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Market Share */}
            <Card className="bg-white rounded-2xl shadow-sm border-0">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-lg">
                  <Building className="w-5 h-5 mr-2 text-blue-600" />
                  Market Share
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold text-gray-900">{venture.market_share}</p>
              </CardContent>
            </Card>

            {/* Funding Ask */}
            <Card className="bg-white rounded-2xl shadow-sm border-0">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-lg">
                  <DollarSign className="w-5 h-5 mr-2 text-green-600" />
                  Funding Ask
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold text-gray-900">{venture.ask}</p>
              </CardContent>
            </Card>

            {/* Equity Range */}
            {venture.equity_range && (
              <Card className="bg-white rounded-2xl shadow-sm border-0">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center text-lg">
                    <Users className="w-5 h-5 mr-2 text-purple-600" />
                    Equity Range
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold text-gray-900">{venture.equity_range}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Additional Information */}
          <Card className="bg-white rounded-2xl shadow-sm border-0 mt-6">
            <CardHeader>
              <CardTitle>Venture Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Created on {new Date(venture.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </CardContent>
          </Card>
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

export default CoFounderViewVentures;