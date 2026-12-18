import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, default: 'India' },
  },
  { _id: false }
);

const hospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    location: { type: locationSchema, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    bloodBank: { type: Boolean, default: true },
    operatingHours: { type: String, default: '24 Hours' },
    acceptedBloodTypes: [{ type: String }],
    rating: { type: Number, default: 4.5 },
    facilities: [{ type: String }],
  },
  { timestamps: true }
);

hospitalSchema.methods.toClientJSON = function toClientJSON() {
  const obj = this.toObject();
  const id = obj._id.toString();
  delete obj._id;
  delete obj.__v;
  return { ...obj, id };
};

export const Hospital = mongoose.model('Hospital', hospitalSchema);
