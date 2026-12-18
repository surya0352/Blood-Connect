import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true, default: 28.6692 },
    lng: { type: Number, required: true, default: 77.4538 },
    address: { type: String, default: '' },
    city: { type: String, required: true, default: 'Ghaziabad' },
    state: { type: String, default: 'Uttar Pradesh' },
    pincode: { type: String, default: '201001' },
    country: { type: String, default: 'India' },
  },
  { _id: false }
);

const donationRecordSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    bloodType: { type: String, required: true },
    units: { type: Number, default: 1 },
    hospital: { type: String, required: true },
    location: locationSchema,
    recipientId: { type: String },
  },
  { _id: true }
);

const availabilitySlotSchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    isRecurring: { type: Boolean, default: true },
  },
  { _id: false }
);

const ratingSchema = new mongoose.Schema(
  {
    recipientId: { type: String, required: true },
    recipientName: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: '' },
    date: { type: Date, default: Date.now },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    phone: { type: String, required: true, trim: true },
    avatar: { type: String },
    role: { type: String, enum: ['donor', 'recipient', 'admin'], default: 'donor' },
    bloodType: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      default: 'O+',
    },
    location: { type: locationSchema, required: true },
    locationConsent: { type: Boolean, default: true },
    contactConsent: { type: Boolean, default: false },
    preferredContactMethod: { type: String, enum: ['phone', 'email', 'in-app'], default: 'in-app' },
    isVerified: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    lastDonation: { type: Date },
    donationHistory: [donationRecordSchema],
    availabilitySchedule: [availabilitySlotSchema],
    preferredHospitals: [{ type: String }],
    totalDonations: { type: Number, default: 0 },
    ratings: [ratingSchema],
    averageRating: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON({ includePrivate = false } = {}) {
  const obj = this.toObject();
  const id = obj._id.toString();
  delete obj._id;
  delete obj.__v;
  delete obj.password;

  // Approximate coordinates for public map display (privacy-preserving area rounding)
  const publicLocation = obj.location
    ? {
        ...obj.location,
        address: obj.location.city ? `${obj.location.city} Area` : obj.location.address,
        lat: includePrivate ? obj.location.lat : Math.round(obj.location.lat * 100) / 100,
        lng: includePrivate ? obj.location.lng : Math.round(obj.location.lng * 100) / 100,
      }
    : undefined;

  return {
    ...obj,
    id,
    phone: includePrivate ? obj.phone : 'Shared on donor consent',
    location: publicLocation,
  };
};

export const User = mongoose.model('User', userSchema);
