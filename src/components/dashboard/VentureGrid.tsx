
import React from 'react';
import { EnhancedVentureCard } from './EnhancedVentureCard';

const sampleVentures = [
  {
    title: 'TechFlow - Project Management SaaS',
    description: 'Revolutionary project management platform designed for remote teams. Streamline workflows, boost productivity, and scale efficiently with AI-powered insights.',
    founder: 'Mike Chen',
    founderInitials: 'MC',
    status: 'Active' as const,
    category: 'SaaS',
    timeAgo: '2 hours ago',
    metrics: {
      users: 1250,
      revenue: '$50K ARR'
    },
    gradient: 'from-blue-600 to-purple-600'
  },
  {
    title: 'EcoVenture - Sustainable Fashion',
    description: 'Connecting eco-conscious consumers with sustainable fashion brands. Marketplace for ethical clothing with full supply chain transparency.',
    founder: 'Sarah Johnson',
    founderInitials: 'SJ',
    status: 'Pending' as const,
    category: 'E-commerce',
    timeAgo: '5 hours ago',
    metrics: {
      users: 890,
      revenue: '$25K ARR'
    },
    gradient: 'from-green-600 to-emerald-600'
  },
  {
    title: 'HealthTech AI - Diagnostic Tool',
    description: 'AI-powered diagnostic assistance for healthcare professionals. Reducing diagnosis time by 60% with machine learning algorithms.',
    founder: 'Dr. Alex Kumar',
    founderInitials: 'AK',
    status: 'Active' as const,
    category: 'HealthTech',
    timeAgo: '1 day ago',
    metrics: {
      users: 450,
      revenue: '$75K ARR'
    },
    gradient: 'from-red-500 to-pink-600'
  },
  {
    title: 'FinanceBot - Personal Finance AI',
    description: 'Smart personal finance assistant helping users save money and invest wisely. Automated budgeting with personalized recommendations.',
    founder: 'Emma Rodriguez',
    founderInitials: 'ER',
    status: 'Completed' as const,
    category: 'FinTech',
    timeAgo: '3 days ago',
    metrics: {
      users: 2100,
      revenue: '$120K ARR'
    },
    gradient: 'from-yellow-500 to-orange-600'
  }
];

export const VentureGrid: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Active Ventures</h2>
        <span className="text-sm text-gray-500">{sampleVentures.length} ventures</span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sampleVentures.map((venture, index) => (
          <EnhancedVentureCard
            key={index}
            {...venture}
          />
        ))}
      </div>
    </div>
  );
};
