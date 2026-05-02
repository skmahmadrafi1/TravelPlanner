import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, required: true },
  comment: { type: String, required: true },
  images: [{ type: String }],
  helpfulCount: { type: Number, default: 0 },
  travelType: { type: String, enum: ['solo', 'couple', 'family', 'friends', 'business'], default: 'solo' },
  visitDate: { type: String, default: '' },
  pros: [{ type: String }],
  cons: [{ type: String }],
}, { timestamps: true });

reviewSchema.index({ destination: 1, user: 1 }, { unique: true });

export default mongoose.model('Review', reviewSchema);
