import {
  User,
  BloodRequest,
  DonorProfile,
  Hospital,
  Notification,
  Location,
  BloodType,
  RequestStatus,
  UserRole,
  DonationRecord,
  AvailabilitySlot,
  DonorRating,
} from '../types';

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

const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(daysBack: number = 365): string {
  const date = new Date();
  date.setDate(date.getDate() - randomInt(0, daysBack));
  return date.toISOString();
}

function generateDonationHistory(count: number): DonationRecord[] {
  const hospitals = ['AIIMS', 'Apollo Hospital', 'Fortis Hospital', 'Max Hospital', 'Medanta', 'Narayana Health'];
  return Array.from({ length: count }, (_, i) => ({
    id: `don-${i + 1}`,
    date: randomDate(730),
    bloodType: randomItem(BLOOD_TYPES),
    units: randomItem([1, 2]),
    hospital: randomItem(hospitals),
    location: randomItem(INDIAN_CITIES),
  }));
}

function generateAvailability(): AvailabilitySlot[] {
  const days = [1, 2, 3, 4, 5]; // Mon-Fri
  return days.map(day => ({
    dayOfWeek: day,
    startTime: '09:00',
    endTime: '17:00',
    isRecurring: true,
  }));
}

function generateRatings(count: number): DonorRating[] {
  const comments = [
    'Very professional and caring donor',
    'Quick response and helpful',
    'Made the process very smooth',
    'Highly recommended',
    'Great experience overall',
  ];
  return Array.from({ length: count }, (_, i) => ({
    id: `rating-${i + 1}`,
    recipientId: `rec-${randomInt(1, 100)}`,
    recipientName: `Patient ${randomInt(1, 100)}`,
    rating: randomInt(4, 5),
    comment: randomItem(comments),
    date: randomDate(180),
  }));
}

export const mockDonors: DonorProfile[] = Array.from({ length: 50 }, (_, i) => {
  const location = randomItem(INDIAN_CITIES);
  const bloodType = randomItem(BLOOD_TYPES);
  const donations = generateDonationHistory(randomInt(1, 15));
  const ratings = generateRatings(randomInt(3, 10));
  const avgRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

  return {
    id: `donor-${i + 1}`,
    name: `Donor ${i + 1}`,
    email: `donor${i + 1}@example.com`,
    phone: `+91-${randomInt(7000000000, 9999999999)}`,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=donor${i + 1}`,
    role: 'donor' as UserRole,
    bloodType,
    location,
    isVerified: Math.random() > 0.3,
    isAvailable: Math.random() > 0.4,
    lastDonation: randomDate(90),
    createdAt: randomDate(730),
    donationHistory: donations,
    availabilitySchedule: generateAvailability(),
    preferredHospitals: ['AIIMS', 'Apollo Hospital'].slice(0, randomInt(1, 2)),
    totalDonations: donations.length,
    ratings,
    averageRating: Math.round(avgRating * 10) / 10,
  };
});

export const mockRecipients: User[] = Array.from({ length: 20 }, (_, i) => ({
  id: `recipient-${i + 1}`,
  name: `Recipient ${i + 1}`,
  email: `recipient${i + 1}@example.com`,
  phone: `+91-${randomInt(7000000000, 9999999999)}`,
  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=recipient${i + 1}`,
  role: 'recipient' as UserRole,
  bloodType: randomItem(BLOOD_TYPES),
  location: randomItem(INDIAN_CITIES),
  isVerified: Math.random() > 0.5,
  isAvailable: false,
  createdAt: randomDate(365),
}));

export const mockRequests: BloodRequest[] = Array.from({ length: 30 }, (_, i) => {
  const recipient = randomItem(mockRecipients);
  const bloodType = randomItem(BLOOD_TYPES);
  const status = randomItem(['pending', 'matched', 'in-progress', 'completed', 'urgent'] as RequestStatus[]);
  const location = randomItem(INDIAN_CITIES);

  return {
    id: `req-${i + 1}`,
    recipientId: recipient.id,
    recipientName: recipient.name,
    recipientPhone: recipient.phone,
    bloodType,
    unitsNeeded: randomInt(1, 5),
    urgency: randomItem(['normal', 'urgent', 'critical']),
    status,
    location,
    hospitalName: randomItem(['AIIMS', 'Apollo Hospital', 'Fortis Hospital', 'Max Hospital']),
    hospitalAddress: `${randomItem(['Sector 1', 'Sector 2', 'Main Road', 'Hospital Road'])}, ${location.city}`,
    doctorName: `Dr. ${randomItem(['Sharma', 'Patel', 'Reddy', 'Kumar', 'Singh'])}`,
    doctorContact: `+91-${randomInt(7000000000, 9999999999)}`,
    notes: 'Patient needs blood for surgery',
    createdAt: randomDate(30),
    updatedAt: randomDate(7),
    expiresAt: new Date(Date.now() + randomInt(1, 7) * 24 * 60 * 60 * 1000).toISOString(),
    matchedDonors: status !== 'pending' ? Array.from({ length: randomInt(1, 3) }, (_, j) => {
      const donor = randomItem(mockDonors);
      return {
        donorId: donor.id,
        donorName: donor.name,
        donorPhone: donor.phone,
        distance: Math.round((Math.random() * 20 + 1) * 10) / 10,
        estimatedTime: `${randomInt(15, 60)} mins`,
        status: randomItem(['pending', 'accepted', 'completed'] as const),
        matchedAt: randomDate(7),
      };
    }) : [],
  };
});

export const mockHospitals: Hospital[] = [
  {
    id: 'hosp-1',
    name: 'All India Institute of Medical Sciences (AIIMS)',
    address: 'Ansari Nagar, New Delhi',
    location: INDIAN_CITIES[0],
    phone: '+91-11-26588500',
    email: 'bloodbank@aiims.edu',
    bloodBank: true,
    operatingHours: '24/7',
    acceptedBloodTypes: BLOOD_TYPES,
    rating: 4.8,
    facilities: ['Blood Bank', 'Component Separation', 'Apheresis', 'Testing Lab'],
  },
  {
    id: 'hosp-2',
    name: 'Apollo Hospital',
    address: 'Bannerghatta Road, Bangalore',
    location: INDIAN_CITIES[2],
    phone: '+91-80-26304050',
    email: 'bloodbank@apollohospitals.com',
    bloodBank: true,
    operatingHours: '24/7',
    acceptedBloodTypes: BLOOD_TYPES,
    rating: 4.7,
    facilities: ['Blood Bank', 'Component Separation', 'Testing Lab'],
  },
  {
    id: 'hosp-3',
    name: 'Tata Memorial Hospital',
    address: 'Parel, Mumbai',
    location: INDIAN_CITIES[1],
    phone: '+91-22-24177000',
    email: 'bloodbank@tmc.gov.in',
    bloodBank: true,
    operatingHours: '8:00 AM - 8:00 PM',
    acceptedBloodTypes: BLOOD_TYPES,
    rating: 4.9,
    facilities: ['Blood Bank', 'Component Separation', 'Apheresis', 'Testing Lab', 'Research'],
  },
  {
    id: 'hosp-4',
    name: 'Christian Medical College (CMC)',
    address: 'Vellore, Tamil Nadu',
    location: { lat: 12.9165, lng: 79.1325, address: 'Vellore', city: 'Vellore', state: 'Tamil Nadu', pincode: '632004', country: 'India' },
    phone: '+91-416-2282000',
    email: 'bloodbank@cmcvellore.ac.in',
    bloodBank: true,
    operatingHours: '24/7',
    acceptedBloodTypes: BLOOD_TYPES,
    rating: 4.8,
    facilities: ['Blood Bank', 'Component Separation', 'Testing Lab'],
  },
  {
    id: 'hosp-5',
    name: 'PGIMER',
    address: 'Sector 12, Chandigarh',
    location: { lat: 30.7415, lng: 76.7681, address: 'Sector 12', city: 'Chandigarh', state: 'Chandigarh', pincode: '160012', country: 'India' },
    phone: '+91-172-2755555',
    email: 'bloodbank@pgimer.edu.in',
    bloodBank: true,
    operatingHours: '24/7',
    acceptedBloodTypes: BLOOD_TYPES,
    rating: 4.7,
    facilities: ['Blood Bank', 'Component Separation', 'Apheresis', 'Testing Lab'],
  },
];

export const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    userId: 'donor-1',
    type: 'request',
    title: 'New Blood Request Near You',
    message: 'A patient needs O+ blood at AIIMS, New Delhi (2.3 km away)',
    isRead: false,
    relatedId: 'req-1',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'notif-2',
    userId: 'donor-1',
    type: 'match',
    title: 'Request Matched!',
    message: 'Your donation for request #req-5 has been accepted by the recipient',
    isRead: false,
    relatedId: 'req-5',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: 'notif-3',
    userId: 'donor-1',
    type: 'reminder',
    title: 'Eligible to Donate Again',
    message: 'It has been 90 days since your last donation. You are now eligible to donate again.',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
];

export const mockCurrentUser: DonorProfile = {
  id: 'donor-1',
  name: 'Rajesh Kumar',
  email: 'rajesh.kumar@example.com',
  phone: '+91-9876543210',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rajesh',
  role: 'donor',
  bloodType: 'O+',
  location: INDIAN_CITIES[0],
  isVerified: true,
  isAvailable: true,
  lastDonation: new Date(Date.now() - 1000 * 60 * 60 * 24 * 95).toISOString(),
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 365).toISOString(),
  donationHistory: generateDonationHistory(8),
  availabilitySchedule: generateAvailability(),
  preferredHospitals: ['AIIMS', 'Apollo Hospital'],
  totalDonations: 8,
  ratings: generateRatings(5),
  averageRating: 4.8,
};

export function getDonorsNearLocation(location: Location, radiusKm: number = 20): DonorProfile[] {
  return mockDonors.filter(donor => {
    const distance = calculateDistance(location, donor.location);
    return distance <= radiusKm && donor.isAvailable && donor.isVerified;
  }).sort((a, b) => calculateDistance(location, a.location) - calculateDistance(location, b.location));
}

export function getCompatibleDonors(bloodType: BloodType, location: Location, radiusKm: number = 20): DonorProfile[] {
  const compatibleTypes = getCompatibleBloodTypes(bloodType);
  return mockDonors.filter(donor => {
    const distance = calculateDistance(location, donor.location);
    return distance <= radiusKm && donor.isAvailable && donor.isVerified && compatibleTypes.includes(donor.bloodType);
  }).sort((a, b) => calculateDistance(location, a.location) - calculateDistance(location, b.location));
}

function getCompatibleBloodTypes(receiverType: BloodType): BloodType[] {
  const compatibility: Record<BloodType, BloodType[]> = {
    'A+': ['A+', 'A-', 'O+', 'O-'],
    'A-': ['A-', 'O-'],
    'B+': ['B+', 'B-', 'O+', 'O-'],
    'B-': ['B-', 'O-'],
    'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    'AB-': ['A-', 'B-', 'AB-', 'O-'],
    'O+': ['O+', 'O-'],
    'O-': ['O-'],
  };
  return compatibility[receiverType] || [];
}

function calculateDistance(loc1: Location, loc2: Location): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(loc2.lat - loc1.lat);
  const dLng = toRad(loc2.lng - loc1.lng);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(loc1.lat)) * Math.cos(toRad(loc2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}