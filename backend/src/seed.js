import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User.js';
import { Hospital } from './models/Hospital.js';
import { BloodRequest } from './models/BloodRequest.js';
import { Notification } from './models/Notification.js';

dotenv.config();

const CITIES = [
  { lat: 28.6692, lng: 77.4538, address: 'Indirapuram', city: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201014', country: 'India' },
  { lat: 28.6415, lng: 77.3714, address: 'Vaishali', city: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201010', country: 'India' },
  { lat: 28.6757, lng: 77.4395, address: 'Raj Nagar', city: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201002', country: 'India' },
  { lat: 28.6139, lng: 77.2090, address: 'Connaught Place', city: 'New Delhi', state: 'Delhi', pincode: '110001', country: 'India' },
  { lat: 28.5355, lng: 77.3910, address: 'Sector 62', city: 'Noida', state: 'Uttar Pradesh', pincode: '201301', country: 'India' },
  { lat: 19.0760, lng: 72.8777, address: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050', country: 'India' },
  { lat: 12.9716, lng: 77.5946, address: 'Koramangala', city: 'Bangalore', state: 'Karnataka', pincode: '560034', country: 'India' },
  { lat: 13.0827, lng: 80.2707, address: 'T. Nagar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017', country: 'India' },
];

export async function seedDatabaseIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  const passwordHash = await bcrypt.hash('password123', 10);

  const demoUsers = await User.insertMany([
    {
      name: 'Surya Kant (Donor)',
      email: 'donor@bloodconnect.org',
      password: passwordHash,
      phone: '+91-9876543210',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=donor-demo',
      role: 'donor',
      bloodType: 'O+',
      location: CITIES[0],
      isVerified: true,
      isAvailable: true,
      isActive: true,
      totalDonations: 8,
      averageRating: 4.9,
      lastDonation: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
      preferredHospitals: ['Yashoda Super Speciality Hospital', 'AIIMS'],
      donationHistory: [
        {
          date: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
          bloodType: 'O+',
          units: 1,
          hospital: 'Yashoda Super Speciality Hospital',
          location: CITIES[0],
        },
      ],
      availabilitySchedule: [
        { dayOfWeek: 1, startTime: '09:00', endTime: '18:00', isRecurring: true },
        { dayOfWeek: 6, startTime: '10:00', endTime: '16:00', isRecurring: true },
      ],
    },
    {
      name: 'Aarav Sharma (Requester)',
      email: 'requester@bloodconnect.org',
      password: passwordHash,
      phone: '+91-9811122233',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=requester-demo',
      role: 'recipient',
      bloodType: 'B+',
      location: CITIES[1],
      isVerified: true,
      isAvailable: false,
      isActive: true,
    },
    {
      name: 'BloodConnect Admin',
      email: 'admin@bloodconnect.org',
      password: passwordHash,
      phone: '+91-9900000001',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin-demo',
      role: 'admin',
      bloodType: 'AB+',
      location: CITIES[0],
      isVerified: true,
      isAvailable: false,
      isActive: true,
    },
  ]);

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const donorNames = [
    'Rohan Verma',
    'Priya Nair',
    'Vikram Singh',
    'Ananya Gupta',
    'Kabir Malhotra',
    'Sneha Iyer',
    'Arjun Mehta',
    'Neha Kapoor',
    'Siddharth Joshi',
    'Pooja Bansal',
    'Karan Chauhan',
    'Divya Tiwari',
  ];

  const extraDonors = donorNames.map((name, idx) => {
    const city = CITIES[idx % CITIES.length];
    return {
      name,
      email: `donor${idx + 1}@bloodconnect.org`,
      password: passwordHash,
      phone: `+91-98100${String(10000 + idx).slice(0, 5)}`,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      role: 'donor',
      bloodType: bloodTypes[idx % bloodTypes.length],
      location: {
        ...city,
        lat: city.lat + (idx % 3) * 0.008,
        lng: city.lng + (idx % 2) * 0.008,
      },
      isVerified: idx % 3 !== 0,
      isAvailable: idx % 4 !== 0,
      isActive: true,
      totalDonations: (idx % 6) + 1,
      averageRating: 4.5 + (idx % 5) * 0.1,
      lastDonation: new Date(Date.now() - (100 + idx * 15) * 24 * 60 * 60 * 1000),
      preferredHospitals: ['Yashoda Super Speciality Hospital', 'Max Super Speciality Hospital'],
    };
  });

  await User.insertMany(extraDonors);

  await Hospital.insertMany([
    {
      name: 'Yashoda Super Speciality Hospital',
      address: 'H-1, Kaushambi, Ghaziabad',
      location: { lat: 28.6416, lng: 77.3228, address: 'Kaushambi', city: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201010', country: 'India' },
      phone: '+91-120-4189500',
      email: 'bloodbank@yashodahospital.org',
      bloodBank: true,
      operatingHours: '24 Hours',
      acceptedBloodTypes: bloodTypes,
      rating: 4.7,
      facilities: ['24x7 Blood Bank', 'Emergency Care', 'Component Separation'],
    },
    {
      name: 'Max Super Speciality Hospital Vaishali',
      address: 'W-3, Sector 1, Vaishali, Ghaziabad',
      location: { lat: 28.6435, lng: 77.3389, address: 'Sector 1, Vaishali', city: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201010', country: 'India' },
      phone: '+91-120-4188000',
      email: 'bloodbank@maxhealthcare.com',
      bloodBank: true,
      operatingHours: '24 Hours',
      acceptedBloodTypes: bloodTypes,
      rating: 4.8,
      facilities: ['24x7 Blood Bank', 'Apheresis', 'Trauma Center'],
    },
    {
      name: 'AIIMS Blood Bank',
      address: 'Ansari Nagar, New Delhi',
      location: CITIES[3],
      phone: '+91-11-26588500',
      email: 'bloodbank@aiims.edu',
      bloodBank: true,
      operatingHours: '24 Hours',
      acceptedBloodTypes: bloodTypes,
      rating: 4.9,
      facilities: ['24x7 Blood Bank', 'Emergency Care', 'Platelet Pheresis'],
    },
    {
      name: 'Fortis Hospital Noida',
      address: 'B-22, Sector 62, Noida',
      location: CITIES[4],
      phone: '+91-120-4300222',
      email: 'bloodbank@fortishealthcare.com',
      bloodBank: true,
      operatingHours: '24 Hours',
      acceptedBloodTypes: bloodTypes,
      rating: 4.6,
      facilities: ['24x7 Blood Bank', 'Emergency Care'],
    },
  ]);

  const donorDemo = demoUsers[0];
  const requesterDemo = demoUsers[1];

  const sampleRequest = await BloodRequest.create({
    recipientId: requesterDemo._id.toString(),
    recipientName: requesterDemo.name,
    recipientPhone: requesterDemo.phone,
    recipientEmail: requesterDemo.email,
    contactPreference: 'phone',
    patientName: 'Ramesh Sharma',
    bloodType: 'O+',
    unitsNeeded: 2,
    urgency: 'urgent',
    status: 'matched',
    location: CITIES[0],
    hospitalName: 'Yashoda Super Speciality Hospital',
    hospitalAddress: 'Kaushambi, Ghaziabad',
    doctorName: 'Dr. Mehta',
    notes: 'Required for scheduled orthopedic surgery.',
    matchedDonors: [
      {
        donorId: donorDemo._id.toString(),
        donorName: donorDemo.name,
        donorPhone: donorDemo.phone,
        distance: 3.4,
        estimatedTime: '15 mins',
        status: 'pending',
        contactShared: false,
      },
    ],
  });

  await Notification.create({
    userId: donorDemo._id.toString(),
    type: 'match',
    title: 'Urgent O+ Blood Request Nearby',
    message: '2 unit(s) needed at Yashoda Super Speciality Hospital, Ghaziabad (3.4 km away).',
    relatedId: sampleRequest._id.toString(),
  });

  console.log('Seeded BloodConnect MongoDB database with Ghaziabad/NCR demo accounts, donors, hospitals, and requests.');
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('seed.js')) {
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bloodconnect';
  mongoose
    .connect(MONGO_URI)
    .then(async () => {
      await seedDatabaseIfEmpty();
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
