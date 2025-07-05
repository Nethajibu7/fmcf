
import React, { useState } from 'react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { ConnectionsHeader } from '@/components/connections/ConnectionsHeader';
import { ConnectionsFilters } from '@/components/connections/ConnectionsFilters';
import { ConnectionCard } from '@/components/connections/ConnectionCard';

// Mock data for connections
const mockConnections = [
  {
    id: '1',
    name: 'Jay Vaughn',
    country: 'USA',
    bio: 'Co-founder of a tech startup focused on solving real-world problems through innovation.',
    role: 'Investor' as const,
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    ventureCount: 6,
    connectionCount: 400
  },
  {
    id: '2',
    name: 'Jay Vaughn',
    country: 'USA',
    bio: 'Co-founder of a tech startup focused on solving real-world problems through innovation.',
    role: 'Co-Founder' as const,
    profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    ventureCount: 6,
    connectionCount: 400
  },
  {
    id: '3',
    name: 'Jay Vaughn',
    country: 'USA',
    bio: 'Co-founder of a tech startup focused on solving real-world problems through innovation.',
    role: 'Co-Founder' as const,
    profileImage: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    ventureCount: 6,
    connectionCount: 400
  },
  {
    id: '4',
    name: 'Jay Vaughn',
    country: 'USA',
    bio: 'Co-founder of a tech startup focused on solving real-world problems through innovation.',
    role: 'Investor' as const,
    profileImage: 'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=150&h=150&fit=crop&crop=face',
    ventureCount: 6,
    connectionCount: 400
  },
  {
    id: '5',
    name: 'Jay Vaughn',
    country: 'USA',
    bio: 'Co-founder of a tech startup focused on solving real-world problems through innovation.',
    role: 'Investor' as const,
    profileImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    ventureCount: 6,
    connectionCount: 400
  },
  {
    id: '6',
    name: 'Jay Vaughn',
    country: 'USA',
    bio: 'Co-founder of a tech startup focused on solving real-world problems through innovation.',
    role: 'Co-Founder' as const,
    profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    ventureCount: 6,
    connectionCount: 400
  }
];

const Connections: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'recent' | 'requested' | 'recommended'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConnections = mockConnections.filter(connection =>
    connection.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    connection.bio.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <DashboardSidebar />
      
      <div className="flex-1 flex flex-col">
        <ConnectionsHeader 
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        
        <main className="flex-1 p-6 overflow-y-auto">
          <ConnectionsFilters
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {filteredConnections.map((connection) => (
              <ConnectionCard
                key={connection.id}
                connection={connection}
              />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Connections;
