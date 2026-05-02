import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  country: { type: String, required: true },
  city: { type: String, required: true },
  description: { type: String, required: true },
  longDescription: { type: String, default: '' },
  category: [{ type: String, enum: ['beach', 'adventure', 'cultural', 'luxury', 'budget', 'wildlife', 'romantic', 'family'] }],
  pricePerDay: { type: Number, required: true },
  rating: { type: Number, default: 4.0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  images: [{ type: String }],
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  highlights: [{ type: String }],
  bestSeason: { type: String },
  localLanguage: { type: String },
  currency: { type: String },
  timezone: { type: String },
  emergencyInfo: {
    police: { type: String, default: '100' },
    ambulance: { type: String, default: '102' },
    fire: { type: String, default: '101' },
    embassy: { type: String, default: '' },
    hospital: { type: String, default: '' },
  },
  weather: {
    avgTemp: { type: Number },
    condition: { type: String },
  },
  popularWith: [{ type: String }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

destinationSchema.index({ name: 'text', country: 'text', city: 'text', description: 'text' }, { default_language: 'none' });

export default mongoose.model('Destination', destinationSchema);
