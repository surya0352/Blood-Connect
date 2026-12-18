import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { Button, Card, Input, Badge, Avatar } from '../components/ui';
import { DonorCard, SearchFilters, BloodTypeBadge } from '../components/features';
import { api } from '../services/api';
import { DonorProfile, SearchFilters as SearchFiltersType, BloodType, Location } from '../types';
import { MapPin, Filter, X, Loader2, MapPin as MapPinIcon, Heart, Shield, Clock, Phone, MessageCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useDebounce } from '../hooks';

const INDIAN_CITIES: Location[] = [
  { lat: 28.6139, lng: 77.2090, address: 'Connaught Place', city: 'New Delhi', state: 'Delhi', pincode: '110001', country: 'India' },
  { lat: 19.0760, lng: 72.8777, address: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050', country: 'India' },
  { lat: 12.9716, lng: 77.5946, address: 'Koramangala', city: 'Bangalore', state: 'Karnataka', pincode: '560034', country: 'India' },
  { lat: 13.0827, lng: 80.2707, address: 'T. Nagar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017', country: 'India' },
  { lat: 22.5726, lng: 88.3639, address: 'Park Street', city: 'Kolkata', state: 'West Bengal', pincode: '700016', country: 'India' },
  { lat: 17.3850, lng: 78.4867, address: 'Banjara Hills', city: 'Hyderabad', state: 'Telangana', pincode: '500034', country: 'India' },
  { lat: 23.0225, lng: 72.5714, address: 'Satellite', city: 'Ahmedabad', state: 'Gujarat', pincode: '380015', country: 'India' },
  { lat: 18.5204, lng: 73.8567, address: 'Koregaon Park', city: 'Pune', state: 'Maharashtra', pincode: '411001', country: 'India' },
];

export function FindDonors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [donors, setDonors] = useState<DonorProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [filters, setFilters] = useState<SearchFiltersType>({
    bloodType: (searchParams.get('bloodType') as BloodType) || undefined,
    radius: searchParams.get('radius') ? parseInt(searchParams.get('radius')!) : 20,
    availability: true,
    urgency: 'normal',
  });

  const debouncedFilters = useDebounce(filters, 300);

  // Get user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc: Location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            address: 'Current Location',
            city: '',
            state: '',
            pincode: '',
            country: 'India',
          };
          setUserLocation(loc);
        },
        () => {
          // Fallback to Delhi
          setUserLocation(INDIAN_CITIES[0]);
        }
      );
    } else {
      setUserLocation(INDIAN_CITIES[0]);
    }
  }, []);

  // Fetch donors when filters change
  useEffect(() => {
    const fetchDonors = async () => {
      setIsLoading(true);
      try {
        const location = userLocation || INDIAN_CITIES[0];
        const result = await api.getCompatibleDonors(
          debouncedFilters.bloodType || 'O+',
          location,
          debouncedFilters.radius
        );
        if (result.success && result.data) {
          let filtered = result.data;

          if (debouncedFilters.availability) {
            filtered = filtered.filter(d => d.isAvailable);
          }

          setDonors(filtered);
        }
      } catch (error) {
        console.error('Failed to fetch donors:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDonors();
  }, [debouncedFilters, userLocation]);

  const handleFilterChange = (newFilters: SearchFiltersType) => {
    setFilters(newFilters);
    const params = new URLSearchParams();
    if (newFilters.bloodType) params.set('bloodType', newFilters.bloodType);
    if (newFilters.radius) params.set('radius', newFilters.radius.toString());
    setSearchParams(params, { replace: true });
  };

  const handleClearFilters = () => {
    setFilters({
      bloodType: undefined,
      radius: 20,
      availability: true,
      urgency: 'normal',
    });
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = filters.bloodType || filters.radius !== 20 || !filters.availability;

  const sortedDonors = useMemo(() => {
    return [...donors].sort((a, b) => {
      if (!userLocation) return 0;
      const distA = calculateDistance(userLocation, a.location);
      const distB = calculateDistance(userLocation, b.location);
      return distA - distB;
    });
  }, [donors, userLocation]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        {/* Page Header */}
        <section className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Find Blood Donors</h1>
                <p className="mt-1 text-gray-600">
                  Search for compatible donors near you. {donors.length} donor{donors.length !== 1 ? 's' : ''} found.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" leftIcon={<MapPin className="w-4 h-4" />} onClick={() => setShowMap(!showMap)}>
                  {showMap ? 'List View' : 'Map View'}
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <SearchFilters
              filters={filters}
              onChange={handleFilterChange}
              onClear={handleClearFilters}
              userLocation={userLocation || undefined}
              isLoading={isLoading}
              resultCount={donors.length}
            />
          </div>
        </section>

        {/* Active Filters Tags */}
        {hasActiveFilters && (
          <div className="bg-gray-50 border-b border-gray-100 px-4 sm:px-6 lg:px-8 py-3">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-2">
              <span className="text-sm text-gray-500">Active filters:</span>
              {filters.bloodType && (
                <Button variant="ghost" size="sm" className="gap-1" onClick={() => handleFilterChange({ ...filters, bloodType: undefined })}>
                  <BloodTypeBadge bloodType={filters.bloodType} size="sm" showIcon={false} />
                  <X className="w-3 h-3" />
                </Button>
              )}
              {filters.radius !== 20 && (
                <Button variant="ghost" size="sm" className="gap-1" onClick={() => handleFilterChange({ ...filters, radius: 20 })}>
                  <MapPin className="w-3 h-3" />
                  Within {filters.radius} km
                  <X className="w-3 h-3" />
                </Button>
              )}
              {!filters.availability && (
                <Button variant="ghost" size="sm" className="gap-1" onClick={() => handleFilterChange({ ...filters, availability: true })}>
                  Show unavailable
                  <X className="w-3 h-3" />
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                Clear all
              </Button>
            </div>
          </div>
        )}

        {/* Results */}
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="p-6 animate-pulse">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-full bg-gray-200" />
                      <div className="flex-1 space-y-3">
                        <div className="h-5 bg-gray-200 rounded w-3/4" />
                        <div className="h-4 bg-gray-200 rounded w-1/2" />
                        <div className="h-4 bg-gray-200 rounded w-1/3" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : donors.length === 0 ? (
              <Card className="p-12 text-center">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No donors found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your search criteria or expand the search radius.</p>
                <Button variant="outline" onClick={handleClearFilters}>
                  Clear all filters
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {sortedDonors.map((donor) => (
                  <DonorCard
                    key={donor.id}
                    donor={donor}
                    userLocation={userLocation || undefined}
                    variant="search-result"
                    onContact={(d) => window.open(`tel:${d.phone.replace(/\D/g, '')}`)}
                    onViewProfile={(d) => console.log('View profile', d.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Map View Placeholder */}
        {showMap && (
          <section className="py-8 bg-white border-t border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <Card className="h-96 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MapPinIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Map View Coming Soon</h3>
                  <p className="text-sm">Interactive map with donor locations will be available soon.</p>
                </div>
              </Card>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

function calculateDistance(loc1: Location, loc2: Location): number {
  const R = 6371;
  const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
  const dLng = (loc2.lng - loc1.lng) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}