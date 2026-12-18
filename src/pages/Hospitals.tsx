import React, { useState, useEffect } from 'react';
import { Header, Footer } from '../components/layout';
import { Button, Card, Input, Badge, Avatar, Select } from '../components/ui';
import { BloodTypeBadge } from '../components/features';
import { api } from '../services/api';
import { Hospital, Location } from '../types';
import { MapPin, Hospital as HospitalIcon, Clock, Phone, Mail, CheckCircle, Star, Navigation, Search, Filter, MapPin as MapPinIcon, Droplet } from 'lucide-react';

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

export function Hospitals() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [showBloodBankOnly, setShowBloodBankOnly] = useState(false);

  useEffect(() => {
    const loadHospitals = async () => {
      setIsLoading(true);
      try {
        const location = userLocation || INDIAN_CITIES[0];
        const result = await api.getHospitals(location, 100);
        if (result.success && result.data) {
          setHospitals(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch hospitals:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadHospitals();

    // Get user location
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
          setUserLocation(INDIAN_CITIES[0]);
        }
      );
    } else {
      setUserLocation(INDIAN_CITIES[0]);
    }
  }, [userLocation]);

  const filteredHospitals = hospitals.filter(hospital => {
    const matchesSearch = !searchQuery ||
      hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hospital.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCity = !selectedCity || hospital.location.city === selectedCity;
    const matchesBloodBank = !showBloodBankOnly || hospital.bloodBank;
    return matchesSearch && matchesCity && matchesBloodBank;
  });

  const cities = [...new Set(hospitals.map(h => h.location.city))].sort();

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

  function formatDistance(km: number): string {
    if (km < 1) return `${Math.round(km * 1000)} m away`;
    return `${km.toFixed(1)} km away`;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        {/* Page Header */}
        <section className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Hospitals & Blood Banks</h1>
                <p className="mt-1 text-gray-600">
                  Find hospitals with blood banks near you. {filteredHospitals.length} hospital{filteredHospitals.length !== 1 ? 's' : ''} found.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search hospitals by name or address..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  leftIcon={<span className="w-10" />}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  options={[{ value: '', label: 'All Cities' }, ...cities.map(c => ({ value: c, label: c }))]}
                  placeholder="Filter by city"
                  className="w-48"
                />
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showBloodBankOnly}
                    onChange={(e) => setShowBloodBankOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Blood Banks Only</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="p-6 animate-pulse">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gray-200" />
                      <div className="flex-1 space-y-3">
                        <div className="h-5 bg-gray-200 rounded w-1/2" />
                        <div className="h-4 bg-gray-200 rounded w-3/4" />
                        <div className="h-4 bg-gray-200 rounded w-1/2" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : filteredHospitals.length === 0 ? (
              <Card className="p-12 text-center">
                <HospitalIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No hospitals found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your search or filters.</p>
                <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedCity(''); setShowBloodBankOnly(false); }}>
                  Clear filters
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredHospitals.map((hospital) => {
                  const distance = userLocation ? calculateDistance(userLocation, hospital.location) : null;
                  return (
                    <Card key={hospital.id} className="p-6 hover:shadow-lg transition-shadow h-full">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                          <HospitalIcon className="w-7 h-7 text-primary-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-semibold text-gray-900 truncate">{hospital.name}</h3>
                              <p className="text-sm text-gray-500 flex items-center gap-1">
                                <MapPinIcon className="w-3.5 h-3.5" />
                                {hospital.location.address}, {hospital.location.city}
                              </p>
                            </div>
                            {hospital.bloodBank && (
                              <Badge variant="success" className="flex-shrink-0">
                                <Droplet className="w-3 h-3 mr-1" />
                                Blood Bank
                              </Badge>
                            )}
                          </div>

                          {distance !== null && (
                            <p className="mt-2 text-sm text-primary-600 flex items-center gap-1">
                              <Navigation className="w-3.5 h-3.5" />
                              {formatDistance(distance)}
                            </p>
                          )}

                          <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                              {hospital.rating.toFixed(1)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {hospital.operatingHours}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {hospital.facilities.slice(0, 3).map((facility) => (
                              <Badge key={facility} variant="gray" className="text-xs">
                                {facility}
                              </Badge>
                            ))}
                            {hospital.facilities.length > 3 && (
                              <Badge variant="gray" className="text-xs">
                                +{hospital.facilities.length - 3} more
                              </Badge>
                            )}
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <Button variant="outline" size="sm" leftIcon={<Phone className="w-3.5 h-3.5" />}>
                              {hospital.phone}
                            </Button>
                            <Button variant="outline" size="sm" leftIcon={<Navigation className="w-3.5 h-3.5" />}>
                              Directions
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}