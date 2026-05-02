import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination', required: true },
  bookingRef: { type: String, unique: true },
  hotel: {
    name: { type: String },
    stars: { type: Number },
    pricePerNight: { type: Number },
    nights: { type: Number },
    checkIn: { type: Date },
    checkOut: { type: Date },
    roomType: { type: String, default: 'Standard' },
    amenities: [{ type: String }],
  },
  transport: {
    type: { type: String, enum: ['flight', 'train', 'bus', 'car'], default: 'flight' },
    from: { type: String },
    to: { type: String },
    departure: { type: Date },
    arrival: { type: Date },
    price: { type: Number },
    operator: { type: String },
    seatClass: { type: String, default: 'Economy' },
  },
  travelers: { type: Number, default: 1 },
  totalCost: { type: Number, required: true },
  taxes: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'confirmed' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'paid' },
  specialRequests: { type: String, default: '' },
}, { timestamps: true });

// Generate booking reference before saving
bookingSchema.pre('save', function (next) {
  if (!this.bookingRef) {
    this.bookingRef = 'TP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  next();
});

export default mongoose.model('Booking', bookingSchema);
