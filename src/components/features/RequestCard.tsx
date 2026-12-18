import React from 'react';
import { Card, Button, Badge, Avatar } from '../ui';
import { BloodTypeBadge } from './BloodTypeBadge';
import { BloodRequest, Location, RequestStatus } from '../../types';
import { MapPin, Clock, AlertTriangle, Heart, UserPlus, CheckCircle, XCircle, Loader2, Phone, MessageCircle, MapPin as MapPinIcon } from 'lucide-react';

const STATUS_CONFIG: Record<RequestStatus, { variant: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'gray'; icon: React.ComponentType<{ className?: string }> }> = {
  pending: { variant: 'warning', icon: Clock },
  matched: { variant: 'info', icon: UserPlus },
  'in-progress': { variant: 'primary', icon: Loader2 },
  completed: { variant: 'success', icon: CheckCircle },
  cancelled: { variant: 'gray', icon: XCircle },
  urgent: { variant: 'danger', icon: AlertTriangle },
};

const URGENCY_COLORS = {
  normal: 'text-gray-600',
  urgent: 'text-orange-600',
  critical: 'text-red-600',
};

function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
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

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  if (diffMins > 0) return `${diffMins}m ago`;
  return 'Just now';
}

interface RequestCardProps {
  request: BloodRequest;
  userLocation?: Location;
  currentUserId?: string;
  onAccept?: (request: BloodRequest) => void;
  onDecline?: (request: BloodRequest) => void;
  onContactRecipient?: (request: BloodRequest) => void;
  onViewDetails?: (request: BloodRequest) => void;
  variant?: 'default' | 'compact' | 'dashboard';
  showActions?: boolean;
}

export function RequestCard({
  request,
  userLocation,
  currentUserId,
  onAccept,
  onDecline,
  onContactRecipient,
  onViewDetails,
  variant = 'default',
  showActions = true,
}: RequestCardProps) {
  const isRecipient = request.recipientId === currentUserId;
  const statusConfig = STATUS_CONFIG[request.status];
  const StatusIcon = statusConfig.icon;
  const matchedDonorCount = request.matchedDonors?.length || 0;
  const acceptedDonorCount = request.matchedDonors?.filter(m => m.status === 'accepted').length || 0;
  const distance = userLocation ? calculateDistance(userLocation, request.location) : null;
  const isUrgent = request.urgency !== 'normal';

  if (variant === 'compact') {
    return (
      <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => onViewDetails?.(request)}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <BloodTypeBadge bloodType={request.bloodType} size="md" />
              <Badge variant={statusConfig.variant} className="text-sm">
                <StatusIcon className="w-3 h-3 mr-1" />
                {request.status.charAt(0).toUpperCase() + request.status.slice(1).replace('-', ' ')}
              </Badge>
              {isUrgent && (
                <Badge variant="danger" className="text-sm">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {request.urgency}
                </Badge>
              )}
            </div>
            <p className="mt-2 text-sm text-gray-600">
              {request.unitsNeeded} unit{request.unitsNeeded > 1 ? 's' : ''} needed
              {request.hospitalName && ` • ${request.hospitalName}`}
            </p>
            <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
              {distance !== null && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {formatDistance(distance)}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {getTimeAgo(request.createdAt)}
              </span>
              {matchedDonorCount > 0 && (
                <span className="flex items-center gap-1 text-primary-600">
                  <UserPlus className="w-3 h-3" />
                  {matchedDonorCount} matched
                </span>
              )}
            </div>
          </div>
          {showActions && !isRecipient && request.status === 'pending' && (
            <div className="flex flex-col gap-2 ml-4">
              <Button variant="primary" size="sm" onClick={(e) => { e.stopPropagation(); onAccept?.(request); }}>
                Donate
              </Button>
            </div>
          )}
        </div>
      </Card>
    );
  }

  if (variant === 'dashboard') {
    return (
      <Card className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <BloodTypeBadge bloodType={request.bloodType} size="lg" />
              <Badge variant={statusConfig.variant}>
                <StatusIcon className="w-3.5 h-3.5 mr-1.5" />
                {request.status.charAt(0).toUpperCase() + request.status.slice(1).replace('-', ' ')}
              </Badge>
              {isUrgent && (
                <Badge variant="danger">
                  <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
                  {request.urgency.toUpperCase()}
                </Badge>
              )}
            </div>
            <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Units Needed</p>
                <p className="font-semibold text-gray-900">{request.unitsNeeded}</p>
              </div>
              <div>
                <p className="text-gray-500">Matched Donors</p>
                <p className="font-semibold text-gray-900">{matchedDonorCount} / {request.unitsNeeded}</p>
              </div>
              <div>
                <p className="text-gray-500">Accepted</p>
                <p className="font-semibold text-green-600">{acceptedDonorCount}</p>
              </div>
              <div>
                <p className="text-gray-500">Created</p>
                <p className="font-semibold text-gray-900">{getTimeAgo(request.createdAt)}</p>
              </div>
            </div>
            {request.hospitalName && (
              <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                <MapPinIcon className="w-4 h-4" />
                <span>{request.hospitalName}</span>
              </div>
            )}
          </div>
          {showActions && (
            <div className="flex flex-col gap-2 ml-4">
              {request.status === 'pending' && !isRecipient && (
                <Button variant="primary" size="sm" onClick={() => onAccept?.(request)}>
                  <Heart className="w-4 h-4 mr-1.5" />
                  Donate
                </Button>
              )}
              {request.status === 'matched' && isRecipient && (
                <Button variant="primary" size="sm" onClick={() => onViewDetails?.(request)}>
                  View Matches
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => onViewDetails?.(request)}>
                Details
              </Button>
            </div>
          )}
        </div>
      </Card>
    );
  }

  // Default variant
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <BloodTypeBadge bloodType={request.bloodType} size="lg" />
            <Badge variant={statusConfig.variant} className="text-base px-3 py-1">
              <StatusIcon className="w-4 h-4 mr-2" />
              {request.status.charAt(0).toUpperCase() + request.status.slice(1).replace('-', ' ')}
            </Badge>
            {isUrgent && (
              <Badge variant="danger" className="text-base px-3 py-1 animate-pulse">
                <AlertTriangle className="w-4 h-4 mr-2" />
                {request.urgency.toUpperCase()} PRIORITY
              </Badge>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-gray-500">Units Needed</p>
              <p className="text-2xl font-bold text-gray-900">{request.unitsNeeded}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Matched Donors</p>
              <p className="text-2xl font-bold text-primary-600">{matchedDonorCount}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Accepted</p>
              <p className="text-2xl font-bold text-green-600">{acceptedDonorCount}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Urgency</p>
              <p className={`text-xl font-bold ${URGENCY_COLORS[request.urgency]}`}>
                {request.urgency.charAt(0).toUpperCase() + request.urgency.slice(1)}
              </p>
            </div>
          </div>

          {request.hospitalName && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-700">
                <MapPinIcon className="w-5 h-5 text-primary-600" />
                <div>
                  <p className="font-medium">{request.hospitalName}</p>
                  {request.hospitalAddress && <p className="text-sm text-gray-500">{request.hospitalAddress}</p>}
                </div>
              </div>
            </div>
          )}

          {request.notes && (
            <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
              <p className="text-sm text-blue-800"><strong>Notes:</strong> {request.notes}</p>
            </div>
          )}

          {request.matchedDonors && request.matchedDonors.length > 0 && (
            <div className="mt-4">
              <h4 className="font-medium text-gray-900 mb-3">Matched Donors</h4>
              <div className="space-y-2">
                {request.matchedDonors.map((match) => (
                  <div key={match.donorId} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Avatar name={match.donorName} size="md" />
                      <div>
                        <p className="font-medium text-gray-900">{match.donorName}</p>
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {formatDistance(match.distance)} • {match.estimatedTime}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={
                        match.status === 'accepted' ? 'success' :
                        match.status === 'declined' ? 'danger' :
                        match.status === 'completed' ? 'info' : 'warning'
                      }
                      size="sm"
                    >
                      {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {showActions && (
          <div className="flex flex-col gap-3 ml-6 min-w-[160px]">
            {request.status === 'pending' && !isRecipient && (
              <>
                <Button variant="primary" className="w-full" onClick={() => onAccept?.(request)}>
                  <Heart className="w-4 h-4 mr-2" />
                  I Can Donate
                </Button>
                <Button variant="outline" className="w-full" onClick={() => onDecline?.(request)}>
                  <XCircle className="w-4 h-4 mr-2" />
                  Can't Donate
                </Button>
              </>
            )}
            {isRecipient && (
              <>
                {request.status === 'matched' && (
                  <Button variant="primary" className="w-full" onClick={() => onViewDetails?.(request)}>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Review Matches
                  </Button>
                )}
                <Button variant="outline" className="w-full" onClick={() => onContactRecipient?.(request)}>
                  <Phone className="w-4 h-4 mr-2" />
                  Contact Hospital
                </Button>
              </>
            )}
            <Button variant="ghost" className="w-full" onClick={() => onViewDetails?.(request)}>
              View Details
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}