export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type RequestStatus = 'pending' | 'matched' | 'in-progress' | 'completed' | 'cancelled' | 'urgent';

export type UserRole = 'donor' | 'recipient' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  role: UserRole;
  bloodType: BloodType;
  location: Location;
  isVerified: boolean;
  isAvailable: boolean;
  isActive?: boolean;
  locationConsent?: boolean;
  contactConsent?: boolean;
  preferredContactMethod?: 'phone' | 'email' | 'in-app';
  lastDonation?: string;
  createdAt: string;
}

export interface Location {
  lat: number;
  lng: number;
  address: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface BloodRequest {
  id: string;
  recipientId: string;
  recipientName: string;
  recipientPhone: string;
  recipientEmail?: string;
  contactPreference?: 'phone' | 'email' | 'in-app';
  patientName?: string;
  bloodType: BloodType;
  unitsNeeded: number;
  urgency: 'normal' | 'urgent' | 'critical';
  status: RequestStatus;
  location: Location;
  hospitalName?: string;
  hospitalAddress?: string;
  doctorName?: string;
  doctorContact?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  matchedDonors?: DonorMatch[];
  expiresAt?: string;
  isFlagged?: boolean;
  flagReason?: string;
}

export interface DonorMatch {
  donorId: string;
  donorName: string;
  donorPhone: string;
  distance: number;
  estimatedTime: string;
  status: 'pending' | 'accepted' | 'unavailable' | 'declined' | 'completed';
  contactShared?: boolean;
  note?: string;
  matchedAt: string;
  respondedAt?: string;
}

export interface DonorProfile extends User {
  donationHistory: DonationRecord[];
  availabilitySchedule: AvailabilitySlot[];
  preferredHospitals: string[];
  totalDonations: number;
  ratings: DonorRating[];
  averageRating: number;
  distance?: number | null;
}

export interface DonationRecord {
  id: string;
  date: string;
  bloodType: BloodType;
  units: number;
  hospital: string;
  location: Location;
  recipientId?: string;
}

export interface AvailabilitySlot {
  dayOfWeek: number; // 0-6
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  isRecurring: boolean;
}

export interface DonorRating {
  id: string;
  recipientId: string;
  recipientName: string;
  rating: number; // 1-5
  comment: string;
  date: string;
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  location: Location;
  phone: string;
  email: string;
  bloodBank: boolean;
  operatingHours: string;
  acceptedBloodTypes: BloodType[];
  rating: number;
  facilities: string[];
}

export interface Notification {
  id: string;
  userId: string;
  type: 'request' | 'match' | 'donation' | 'reminder' | 'system';
  title: string;
  message: string;
  isRead: boolean;
  relatedId?: string;
  createdAt: string;
}

export interface ReportItem {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: 'request' | 'user';
  targetId: string;
  reason: 'fake' | 'duplicate' | 'abusive' | 'spam' | 'incorrect-info' | 'other';
  description?: string;
  status: 'open' | 'reviewed' | 'resolved' | 'dismissed';
  adminNote?: string;
  reviewedBy?: string;
  createdAt: string;
}

export interface AdminStats {
  totalDonors: number;
  availableDonors: number;
  totalRequesters: number;
  pendingRequests: number;
  inProgressRequests: number;
  fulfilledRequests: number;
  openReports: number;
}

export interface SearchFilters {
  bloodType?: BloodType;
  location?: Location;
  radius?: number; // in km
  availability?: boolean;
  urgency?: 'normal' | 'urgent' | 'critical';
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const BLOOD_COMPATIBILITY: Record<BloodType, BloodType[]> = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  'AB-': ['A-', 'B-', 'AB-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'],
};

export const URGENCY_LABELS = {
  normal: 'Normal',
  urgent: 'Urgent',
  critical: 'Critical',
} as const;

export const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'Pending',
  matched: 'Matched',
  'in-progress': 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  urgent: 'Urgent',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  donor: 'Donor',
  recipient: 'Recipient',
  admin: 'Admin',
};
