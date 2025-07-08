import React, { useState } from 'react';

interface FilterOption {
  id: string;
  label: string;
  checked: boolean;
}

interface FilterPanelProps {
  className?: string;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({ className = '' }) => {
  const [sortBy, setSortBy] = useState('Most Recent');
  const [filters, setFilters] = useState<FilterOption[]>([
    { id: 'ventures', label: 'Ventures', checked: false },
    { id: 'weather-updates', label: 'Venture weather updates', checked: false },
    { id: 'pitch-decks', label: 'Pitch deck slides', checked: false },
    { id: 'confessions', label: 'Venture confession', checked: false }
  ]);

  const handleFilterChange = (filterId: string) => {
    setFilters(prev => 
      prev.map(filter => 
        filter.id === filterId 
          ? { ...filter, checked: !filter.checked }
          : filter
      )
    );
  };

  const handleSortChange = () => {
    const sortOptions = ['Most Recent', 'Most Popular', 'Oldest First'];
    const currentIndex = sortOptions.indexOf(sortBy);
    const nextIndex = (currentIndex + 1) % sortOptions.length;
    setSortBy(sortOptions[nextIndex]);
  };

  return (
    <aside className={`w-full text-[#1C1C1C] max-md:mt-9 ${className}`} role="complementary" aria-label="Content filters">
      <div className="flex w-full items-stretch gap-[11px]">
        <div className="bg-white border flex flex-col text-[13px] font-bold whitespace-nowrap tracking-[2px] leading-loose justify-center px-10 py-3.5 rounded-[14px] border-[rgba(247,245,246,1)] border-solid max-md:px-5">
          <span className="text-[#1C1C1C]">FILTER</span>
        </div>
        <button
          onClick={handleSortChange}
          className="bg-white border flex items-stretch gap-[23px] text-sm font-normal leading-6 pl-3 pr-[29px] py-1.5 rounded-[14px] border-[rgba(247,245,246,1)] border-solid max-md:pr-5 transition-all hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          aria-label={`Sort by: ${sortBy}. Click to change sorting`}
        >
          <span className="text-[#1C1C1C]">{sortBy}</span>
          <img
            src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/e0c879b355a28802bbc5005b995045e7733ddf7b?placeholderIfAbsent=true"
            className="aspect-[1.8] object-contain w-[18px] stroke-[2px] stroke-[#1C1C1C] shrink-0 my-auto"
            alt=""
            aria-hidden="true"
          />
        </button>
      </div>
      
      <fieldset className="mt-[31px]">
        <legend className="sr-only">Filter content by type</legend>
        <div className="space-y-4">
          {filters.map((filter) => (
            <label
              key={filter.id}
              className="bg-[rgba(68,68,68,0.05)] flex overflow-hidden text-sm font-medium leading-6 rounded-[14px] cursor-pointer transition-all hover:bg-[rgba(68,68,68,0.08)] focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2"
            >
              <div className="flex min-w-60 w-full gap-3 flex-1 shrink basis-[0%] p-3">
                <div className="rounded bg-white border flex w-6 shrink-0 h-6 border-[rgba(238,238,238,1)] border-solid relative">
                  <input
                    type="checkbox"
                    checked={filter.checked}
                    onChange={() => handleFilterChange(filter.id)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    aria-describedby={`${filter.id}-label`}
                  />
                  {filter.checked && (
                    <div className="absolute inset-1 bg-blue-500 rounded-sm" aria-hidden="true" />
                  )}
                </div>
                <div className="flex overflow-hidden w-[206px]">
                  <span id={`${filter.id}-label`} className="text-[#1C1C1C]">
                    {filter.label}
                  </span>
                </div>
              </div>
            </label>
          ))}
        </div>
      </fieldset>
      
      {filters.some(f => f.checked) && (
        <div className="mt-4 p-3 bg-blue-50 rounded-[14px]" role="status" aria-live="polite">
          <p className="text-sm text-blue-800">
            Active filters: {filters.filter(f => f.checked).map(f => f.label).join(', ')}
          </p>
        </div>
      )}
    </aside>
  );
};