import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    reporterId: { type: String, required: true },
    reporterName: { type: String, required: true },
    targetType: { type: String, enum: ['request', 'user'], required: true },
    targetId: { type: String, required: true },
    reason: {
      type: String,
      enum: ['fake', 'duplicate', 'abusive', 'spam', 'incorrect-info', 'other'],
      required: true,
    },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: ['open', 'reviewed', 'resolved', 'dismissed'],
      default: 'open',
    },
    adminNote: { type: String, default: '' },
    reviewedBy: { type: String },
  },
  { timestamps: true }
);

reportSchema.methods.toClientJSON = function toClientJSON() {
  const obj = this.toObject();
  const id = obj._id.toString();
  delete obj._id;
  delete obj.__v;
  return { ...obj, id };
};

export const Report = mongoose.model('Report', reportSchema);
