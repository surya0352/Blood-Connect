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

const donorMatchSchema = new mongoose.Schema(
  {
    donorId: { type: String, required: true },
    donorName: { type: String, required: true },
    donorPhone: { type: String, default: '' },
    distance: { type: Number, default: 0 },
    estimatedTime: { type: String, default: '20 mins' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'unavailable', 'declined', 'completed'],
      default: 'pending',
    },
    contactShared: { type: Boolean, default: false },
    note: { type: String, default: '' },
    matchedAt: { type: Date, default: Date.now },
    respondedAt: { type: Date },
  },
  { _id: false }
);

const bloodRequestSchema = new mongoose.Schema(
  {
    recipientId: { type: String, required: true },
    recipientName: { type: String, required: true },
    recipientPhone: { type: String, required: true },
    recipientEmail: { type: String, default: '' },
    contactPreference: { type: String, enum: ['phone', 'email', 'in-app'], default: 'phone' },
    patientName: { type: String, default: '' },
    bloodType: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      required: true,
    },
    unitsNeeded: { type: Number, required: true, min: 1, max: 20 },
    urgency: { type: String, enum: ['normal', 'urgent', 'critical'], default: 'normal' },
    status: {
      type: String,
      enum: ['pending', 'matched', 'in-progress', 'completed', 'cancelled', 'urgent'],
      default: 'pending',
    },
    location: { type: locationSchema, required: true },
    hospitalName: { type: String, default: '' },
    hospitalAddress: { type: String, default: '' },
    doctorName: { type: String },
    doctorContact: { type: String },
    notes: { type: String },
    matchedDonors: [donorMatchSchema],
    expiresAt: { type: Date },
    isFlagged: { type: Boolean, default: false },
    flagReason: { type: String, default: '' },
  },
  { timestamps: true }
);

bloodRequestSchema.methods.toClientJSON = function toClientJSON({ viewerId, viewerRole } = {}) {
  const obj = this.toObject();
  const id = obj._id.toString();
  delete obj._id;
  delete obj.__v;

  const isOwnerOrAdmin = viewerRole === 'admin' || (viewerId && obj.recipientId === viewerId);

  const matchedDonors = (obj.matchedDonors || []).map((match) => {
    const canSeeDonorPhone =
      viewerRole === 'admin' ||
      (viewerId && match.donorId === viewerId) ||
      (isOwnerOrAdmin && match.status === 'accepted' && match.contactShared);

    return {
      ...match,
      donorPhone: canSeeDonorPhone ? match.donorPhone : 'Shared on donor consent',
    };
  });

  const canSeeRecipientPhone =
    isOwnerOrAdmin ||
    (viewerId && matchedDonors.some((m) => m.donorId === viewerId && m.status === 'accepted'));

  return {
    ...obj,
    id,
    recipientPhone: canSeeRecipientPhone ? obj.recipientPhone : 'Available after response',
    matchedDonors,
  };
};

export const BloodRequest = mongoose.model('BloodRequest', bloodRequestSchema);
