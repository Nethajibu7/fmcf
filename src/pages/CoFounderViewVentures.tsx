import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CoFounderDashboardSidebar } from '@/components/dashboard/CoFounderDashboardSidebar';
import { CoFounderHeader } from '@/components/cofounder';
import { ArrowLeft, Edit, Share2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

const CoFounderViewVentures: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [venture, setVenture] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchVenture = async () => {
    if (!id || !user) return;

    try {
      const { data, error } = await supabase
        .from('ventures')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching venture:', error);
        navigate('/cofounder-ventures');
      } else {
        setVenture(data);
      }
    } catch (error) {
      console.error('Error fetching venture:', error);
      navigate('/cofounder-ventures');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenture();
  }, [id, user]);

  const handleBack = () => {
    navigate('/cofounder-ventures');
  };

  const handleEdit = () => {
    // Navigate to edit page or open edit modal
    console.log('Edit venture:', venture);
  };

  const handleShare = () => {
    // Implement share functionality
    console.log('Share venture:', venture);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <div className="hidden lg:block">
          <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
            <CoFounderDashboardSidebar />
          </div>
        </div>
        <div className="flex-1 lg:ml-64">
          <CoFounderHeader />
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading venture...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!venture) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <div className="hidden lg:block">
          <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
            <CoFounderDashboardSidebar />
          </div>
        </div>
        <div className="flex-1 lg:ml-64">
          <CoFounderHeader />
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <p className="text-gray-600 mb-4">Venture not found</p>
              <Button onClick={handleBack}>Go Back</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
          <CoFounderDashboardSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        <CoFounderHeader />
        <div className="p-6">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={handleBack}
            className="mb-6 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Ventures
          </Button>

          {/* Venture Details Card */}
          <Card className="bg-white rounded-2xl shadow-sm border-0 overflow-hidden">
            <CardContent className="p-0">
              {/* Hero Section with Image/Logo */}
              <div className="relative w-full h-64 flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-600 to-purple-700">
                {venture.image_url && (
                  <img 
                    src={venture.image_url} 
                    alt={venture.venture_name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div className="relative z-10 text-center">
                  {venture.logo_url ? (
                    <img 
                      src={venture.logo_url} 
                      alt={venture.venture_name}
                      className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-white shadow-lg object-cover"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-lg">
                      <span className="text-blue-600 text-3xl font-bold">
                        {venture.venture_name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <h1 className="text-3xl font-bold text-white mb-2">{venture.venture_name}</h1>
                  {venture.industry && (
                    <Badge className="bg-white text-blue-600">
                      {venture.industry}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Content Section */}
              <div className="p-8">
                {/* Action Buttons */}
                <div className="flex gap-4 mb-8">
                  <Button onClick={handleEdit} className="flex-1 bg-blue-600 hover:bg-blue-700">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Venture
                  </Button>
                  <Button onClick={handleShare} variant="outline" className="flex-1">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                </div>

                {/* Venture Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Basic Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                    <div className="space-y-3">
                      {venture.tagline && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Tagline</label>
                          <p className="text-gray-900">{venture.tagline}</p>
                        </div>
                      )}
                      {venture.industry && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Industry</label>
                          <p className="text-gray-900">{venture.industry}</p>
                        </div>
                      )}
                      {venture.stage && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Stage</label>
                          <p className="text-gray-900">{venture.stage}</p>
                        </div>
                      )}
                      {venture.location && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Location</label>
                          <p className="text-gray-900">{venture.location}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Description</h3>
                    {venture.description ? (
                      <p className="text-gray-700 leading-relaxed">{venture.description}</p>
                    ) : (
                      <p className="text-gray-500 italic">No description provided</p>
                    )}
                  </div>
                </div>

                {/* Additional Details */}
                {(venture.target_market || venture.business_model || venture.funding_goal) && (
                  <div className="mt-8 pt-8 border-t border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {venture.target_market && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Target Market</label>
                          <p className="text-gray-900">{venture.target_market}</p>
                        </div>
                      )}
                      {venture.business_model && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Business Model</label>
                          <p className="text-gray-900">{venture.business_model}</p>
                        </div>
                      )}
                      {venture.funding_goal && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Funding Goal</label>
                          <p className="text-gray-900">${venture.funding_goal.toLocaleString()}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Timestamps */}
                <div className="mt-8 pt-8 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Created: {new Date(venture.created_at).toLocaleDateString()}
                    {venture.updated_at !== venture.created_at && (
                      <span className="ml-4">
                        Updated: {new Date(venture.updated_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CoFounderViewVentures;