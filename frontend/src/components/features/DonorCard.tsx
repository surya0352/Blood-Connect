import React from 'react';
import { Card, Button, Badge, Avatar } from '../ui';
import { BloodTypeBadge } from './BloodTypeBadge';
import { DonorProfile, Location } from '../../types';
import { MapPin, Clock, Star, Shield, Heart, Phone, MessageCircle } from 'lucide-react';

interface DonorCardProps {
  donor: DonorProfile;
  userLocation?: Location;
  onContact?: (donor: DonorProfile) => void;
  onViewProfile?: (donor: DonorProfile) => void;
  showDistance?: boolean;
  variant?: 'default' | 'compact' | 'search-result';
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

function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  if (diffMinutes > 0) return `${diffMinutes}m ago`;
  return 'Just now';
}

export function DonorCard({
  donor,
  userLocation,
  onContact,
  onViewProfile,
  showDistance = true,
  variant = 'default',
}: DonorCardProps) {
  const distance = userLocation && showDistance ? calculateDistance(userLocation, donor.location) : null;
  const lastDonationAgo = donor.lastDonation ? getTimeAgo(donor.lastDonation) : null;
  const canDonate = donor.lastDonation ? (new Date().getTime() - new Date(donor.lastDonation).getTime()) > 90 * 24 * 60 * 60 * 1000 : true;

  if (variant === 'compact') {
    return (
      <Card className="p-4 flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => onViewProfile?.(donor)}>
        <Avatar src={donor.avatar} name={donor.name} size="lg" status={donor.isAvailable ? 'online' : 'offline'} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900 truncate">{donor.name}</h3>
            <BloodTypeBadge bloodType={donor.bloodType} size="sm" />
            {donor.isVerified && <Shield className="w-4 h-4 text-green-500" aria-label="Verified donor" />}
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
            {distance && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {formatDistance(distance)}
              </span>
            )}
            {donor.totalDonations > 0 && (
              <span className="flex items-center gap-1">
                <Heart className="w-3.5 h-3.5" />
                {donor.totalDonations} donations
              </span>
            )}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onContact?.(donor); }}>
          Contact
        </Button>
      </Card>
    );
  }

  if (variant === 'search-result') {
    return (
      <Card className="p-5 hover:shadow-lg transition-shadow">
        <div className="flex items-start gap-4">
          <Avatar src={donor.avatar} name={donor.name} size="xl" status={donor.isAvailable ? 'online' : 'offline'} />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-gray-900">{donor.name}</h3>
                  <BloodTypeBadge bloodType={donor.bloodType} size="md" />
                  {donor.isVerified && (
                    <Badge variant="success" dot>Verified</Badge>
                  )}
                  {canDonate ? (
                    <Badge variant="success" dot>Available Now</Badge>
                  ) : (
                    <Badge variant="warning" dot>On Cooldown</Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-500">
                  {distance && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      {formatDistance(distance)} away
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {donor.availabilitySchedule.length > 0 ? 'Available weekdays 9AM-5PM' : 'Check availability'}
                  </span>
                  {donor.totalDonations > 0 && (
                    <span className="flex items-center gap-1.5">
                      <Heart className="w-4 h-4 text-red-500" />
                      {donor.totalDonations} donations
                    </span>
                  )}
                  {donor.averageRating > 0 && (
                    <span className="flex items-center gap-1.5">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      {donor.averageRating.toFixed(1)} ({donor.ratings.length} reviews)
                    </span>
                  )}
                </div>
              </div>
            </div>
            {donor.lastDonation && (
              <p className="mt-2 text-sm text-gray-500">
                Last donation: {lastDonationAgo} at {donor.donationHistory[0]?.hospital || 'Unknown'}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2 ml-4">
            <Button variant="primary" size="sm" onClick={() => onContact?.(donor)} disabled={!canDonate}>
              <Phone className="w-4 h-4 mr-1.5" />
              Contact
            </Button>
            <Button variant="outline" size="sm" onClick={() => onViewProfile?.(donor)}>
              <MessageCircle className="w-4 h-4 mr-1.5" />
              Message
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // Default variant
  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        <Avatar src={donor.avatar} name={donor.name} size="2xl" status={donor.isAvailable ? 'online' : 'offline'} />
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-xl font-semibold text-gray-900">{donor.name}</h3>
            <BloodTypeBadge bloodType={donor.bloodType} size="lg" />
            {donor.isVerified && (
              <Badge variant="success" dot className="text-sm">
                <Shield className="w-3 h-3 mr-1" />
                Verified Donor
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-4 mt-3 text-gray-600">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {donor.location.address}, {donor.location.city}
            </span>
            {distance !== null && (
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {formatDistance(distance)} from you
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Phone className="w-4 h-4" />
              {donor.phone}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Badge variant="info" className="text-sm">
              {donor.totalDonations} Total Donations
            </Badge>
            {donor.averageRating > 0 && (
              <Badge variant="warning" className="text-sm">
                <Star className="w-3 h-3 fill-current mr-1" />
                {donor.averageRating.toFixed(1)} Rating
              </Badge>
            )}
            {donor.lastDonation && (
              <Badge variant="gray" className="text-sm">
                <Clock className="w-3 h-3 mr-1" />
                Last: {lastDonationAgo}
              </Badge>
            )}
          </div>
        </div>
      </div>
      <div className="mt-6 pt-6 border-t border-gray-100 flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => onContact?.(donor)} disabled={!canDonate} className="flex-1 min-w-[140px]">
          <Phone className="w-4 h-4 mr-2" />
          Call Donor
        </Button>
        <Button variant="outline" onClick={() => onViewProfile?.(donor)} className="flex-1 min-w-[140px]">
          <MessageCircle className="w-4 h-4 mr-2" />
          Send Message
        </Button>
        <Button variant="ghost" onClick={() => onViewProfile?.(donor)}>
          View Full Profile
        </Button>
      </div>
    </Card>
  );
}