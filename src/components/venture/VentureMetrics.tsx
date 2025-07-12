
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

export const VentureMetrics: React.FC = () => {
  const metricsData = [
    { month: 'Dec2', value: 6 },
    { month: 'Dec3', value: 10 },
    { month: 'Dec4', value: 7 },
    { month: 'Dec5', value: 5 },
    { month: 'Dec6', value: 9 }
  ];

  const maxValue = Math.max(...metricsData.map(d => d.value));

  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6 text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">1,200+</h3>
            <p className="text-gray-600">paying farms onboarded across the U.S.</p>
          </CardContent>
        </Card>
        
        <Card className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6 text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">70%</h3>
            <p className="text-gray-600">customer retention rate.</p>
          </CardContent>
        </Card>
      </div>

      {/* Bar Chart */}
      <Card className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <div className="flex items-end justify-center space-x-4 h-48">
            {metricsData.map((data, index) => (
              <div key={index} className="flex flex-col items-center">
                <div 
                  className="bg-blue-500 rounded-t-lg w-12 transition-all duration-300 hover:bg-blue-600"
                  style={{ 
                    height: `${(data.value / maxValue) * 120}px`,
                    minHeight: '20px'
                  }}
                ></div>
                <span className="text-sm text-gray-600 mt-2">{data.month}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
