import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['request', 'match', 'donation', 'reminder', 'system'],
      default: 'system',
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    relatedId: { type: String },
  },
  { timestamps: true }
);

notificationSchema.methods.toClientJSON = function toClientJSON() {
  const obj = this.toObject();
  const id = obj._id.toString();
  delete obj._id;
  delete obj.__v;
  return { ...obj, id };
};

export const Notification = mongoose.model('Notification', notificationSchema);
