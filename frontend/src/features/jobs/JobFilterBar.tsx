import React from 'react';
import { Search, MapPin, Filter, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';

interface JobFilterBarProps {
  search: string;
  setSearch: (val: string) => void;
  location: string;
  setLocation: (val: string) => void;
  employmentType: string;
  setEmploymentType: (val: string) => void;
  onClear: () => void;
}

export const JobFilterBar: React.FC<JobFilterBarProps> = ({
  search,
  setSearch,
  location,
  setLocation,
  employmentType,
  setEmploymentType,
  onClear,
}) => {
  const hasActiveFilters = search || location || employmentType;

  return (
    <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
        {/* Search input */}
        <div className="md:col-span-5">
          <Input
            placeholder="Job title, company, or technical skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        {/* Location input */}
        <div className="md:col-span-3">
          <Input
            placeholder="Location (e.g. Remote, SF)..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            leftIcon={<MapPin className="w-4 h-4" />}
          />
        </div>

        {/* Employment Type dropdown */}
        <div className="md:col-span-3">
          <Select
            value={employmentType}
            onChange={setEmploymentType}
            placeholder="All Job Types"
            options={[
              { value: '', label: 'All Job Types' },
              { value: 'Full-time', label: 'Full-time' },
              { value: 'Part-time', label: 'Part-time' },
              { value: 'Remote', label: 'Remote' },
              { value: 'Internship', label: 'Internship' },
            ]}
          />
        </div>

        {/* Clear button */}
        <div className="md:col-span-1 flex items-center justify-center">
          {hasActiveFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="text-slate-500 hover:text-slate-900 w-full"
              title="Clear Filters"
            >
              <X className="w-4 h-4" />
            </Button>
          ) : (
            <div className="text-slate-300 flex items-center justify-center">
              <Filter className="w-4 h-4" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
