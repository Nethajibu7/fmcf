
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FilterSidebar } from './FilterSidebar';
import { 
  Lightbulb, 
  CloudSun, 
  MessageSquare,
  Filter,
  ChevronDown
} from 'lucide-react';

interface DashboardActionSectionProps {
  onCreateVenture?: () => void;
  onWeatherUpdate?: () => void;
  onShareConfession?: () => void;
}

export const DashboardActionSection: React.FC<DashboardActionSectionProps> = ({
  onCreateVenture,
  onWeatherUpdate,
  onShareConfession
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-4">
      {/* Three Action Cards */}
      <div className="space-y-4">
        {/* Create New Venture Card */}
        <Card 
          className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 rounded-2xl"
          onClick={onCreateVenture}
        >
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-500 rounded-xl group-hover:bg-blue-600 transition-colors duration-200">
                <Lightbulb className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Create New Venture</h3>
                <p className="text-sm text-gray-600">Launch your innovative new venture</p>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Post Venture Weather Update Card */}
        <Card 
          className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 rounded-2xl"
          onClick={onWeatherUpdate}
        >
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-orange-500 rounded-xl group-hover:bg-orange-600 transition-colors duration-200">
                <CloudSun className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Post Venture Weather Update</h3>
                <p className="text-sm text-gray-600">Update with latest progress insights</p>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Share Venture Confession Card */}
        <Card 
          className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 rounded-2xl"
          onClick={onShareConfession}
        >
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-purple-500 rounded-xl group-hover:bg-purple-600 transition-colors duration-200">
                <MessageSquare className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Share Venture Confession</h3>
                <p className="text-sm text-gray-600">Reveal honest venture reflections</p>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Section */}
      <Card className="border-0 shadow-sm rounded-2xl bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <Filter className="h-5 w-5 text-gray-600" />
              <span className="font-semibold text-gray-900 text-sm tracking-wide">FILTER</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Most Recent</span>
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              'Ventures',
              'Venture weather updates', 
              'Pitch deck slides',
              'Venture confession'
            ].map((filter, index) => (
              <div key={filter} className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id={`filter-${index}`}
                  defaultChecked={index === 0}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <label 
                  htmlFor={`filter-${index}`}
                  className="text-sm font-medium text-gray-700 cursor-pointer"
                >
                  {filter}
                </label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
