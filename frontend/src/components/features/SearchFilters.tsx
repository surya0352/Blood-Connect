import React, { useState } from 'react';
import { Card, Button, Input, Select, Badge } from '../ui';
import { BloodTypeBadge } from './BloodTypeBadge';
import { SearchFilters as SearchFiltersType, BloodType, Location } from '../../types';
import { MapPin, SlidersHorizontal, X, MapPin as MapPinIcon } from 'lucide-react';

interface SearchFiltersProps {
  filters: SearchFiltersType;
  onChange: (filters: SearchFiltersType) => void;
  onClear: () => void;
  userLocation?: Location;
  isLoading?: boolean;
  resultCount?: number;
}

const RADIUS_OPTIONS = [
  { value: '5', label: 'Within 5 km' },
  { value: '10', label: 'Within 10 km' },
  { value: '20', label: 'Within 20 km' },
  { value: '50', label: 'Within 50 km' },
  { value: '100', label: 'Within 100 km' },
];

const URGENCY_OPTIONS = [
  { value: 'normal', label: 'Normal' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'critical', label: 'Critical' },
];

export function SearchFilters({
  filters,
  onChange,
  onClear,
  userLocation,
  isLoading = false,
  resultCount,
}: SearchFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [locationInput, setLocationInput] = useState(filters.location?.address || '');

  const hasActiveFilters = !!(
    filters.bloodType ||
    filters.radius ||
    filters.availability ||
    filters.urgency
  );

  const handleBloodTypeChange = (bloodType: BloodType) => {
    onChange({ ...filters, bloodType: filters.bloodType === bloodType ? undefined : bloodType });
  };

  const handleRadiusChange = (radius: string) => {
    onChange({ ...filters, radius: radius ? parseInt(radius) : undefined });
  };

  const handleAvailabilityChange = (checked: boolean) => {
    onChange({ ...filters, availability: checked });
  };

  const handleUrgencyChange = (urgency: string) => {
    onChange({ ...filters, urgency: urgency as 'normal' | 'urgent' | 'critical' });
  };

  const handleLocationChange = (address: string) => {
    setLocationInput(address);
    // In a real app, you'd geocode the address here
    // For now, we'll just update the location object
  };

  return (
    <div className="space-y-4">
      {/* Quick Filters Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <BloodTypeSelector
          value={filters.bloodType}
          onChange={handleBloodTypeChange}
          className="flex-1 min-w-[200px]"
        />

        <Select
          value={filters.radius?.toString() || ''}
          onChange={(e) => handleRadiusChange(e.target.value)}
          options={RADIUS_OPTIONS}
          placeholder="Distance"
          className="flex-1 min-w-[160px] max-w-[200px]"
        />

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.availability}
            onChange={(e) => handleAvailabilityChange(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm font-medium text-gray-700">Available Now</span>
        </label>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onClear} className="flex items-center gap-1.5">
            <X className="w-4 h-4" />
            Clear All
          </Button>
        )}
      </div>

      {/* Expanded Filters */}
      <Button
        variant="outline"
        size="sm"
        className="w-full justify-between"
        onClick={() => setIsExpanded(!isExpanded)}
        leftIcon={<SlidersHorizontal className="w-4 h-4" />}
      >
        <span>Advanced Filters</span>
        <span className="text-sm text-gray-500">{isExpanded ? 'Hide' : 'Show'}</span>
      </Button>

      {isExpanded && (
        <Card className="p-4 space-y-4 animate-in slide-down">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <Input
              value={locationInput}
              onChange={(e) => handleLocationChange(e.target.value)}
              placeholder="Enter city, area, or pincode"
              leftIcon={<MapPinIcon className="w-4 h-4" />}
            />
            {userLocation && (
              <p className="mt-1 text-xs text-gray-500">
                Currently using: {userLocation.address}, {userLocation.city}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Urgency Level</label>
            <Select
              value={filters.urgency || ''}
              onChange={(e) => handleUrgencyChange(e.target.value)}
              options={URGENCY_OPTIONS}
              placeholder="Select urgency"
            />
          </div>

          <div className="pt-2">
            <Button variant="primary" className="w-full" onClick={() => setIsExpanded(false)} disabled={isLoading}>
              {isLoading ? 'Searching...' : `Search${resultCount !== undefined ? ` (${resultCount} results)` : ''}`}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function BloodTypeSelector({
  value,
  onChange,
  className = '',
}: {
  value?: BloodType;
  onChange: (type: BloodType) => void;
  className?: string;
}) {
  const bloodTypes: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className={`flex flex-wrap gap-2 ${className}`} role="radiogroup" aria-label="Select blood type">
      {bloodTypes.map((type) => (
        <button
          key={type}
          type="button"
          onClick={() => onChange(type)}
          className={`
            px-3 py-2 rounded-xl border-2 font-medium text-sm transition-all duration-200
            ${value === type
              ? 'border-primary-600 bg-primary-50 text-primary-700 shadow-sm shadow-primary-500/25'
              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'}
          `}
          role="radio"
          aria-checked={value === type}
        >
          {type}
        </button>
      ))}
      {!value && (
        <button
          type="button"
          onClick={() => onChange(undefined as any)}
          className="px-3 py-2 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium text-sm hover:border-gray-300"
        >
          All Types
        </button>
      )}
    </div>
  );
}