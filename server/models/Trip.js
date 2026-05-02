import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  time: { type: String, default: '09:00' },
  duration: { type: Number, default: 2 }, // hours
  cost: { type: Number, default: 0 },
  type: { type: String, enum: ['sightseeing', 'food', 'adventure', 'transport', 'accommodation', 'shopping', 'entertainment'], default: 'sightseeing' },
  location: { type: String, default: '' },
  notes: { type: String, default: '' },
  completed: { type: Boolean, default: false },
});

const daySchema = new mongoose.Schema({
  dayNumber: { type: Number, required: true },
  date: { type: String, default: '' },
  title: { type: String, default: '' },
  activities: [activitySchema],
});

const tripSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  startDate: { type: Date },
  endDate: { type: Date },
  numberOfDays: { type: Number, default: 1 },
  travelers: { type: Number, default: 1 },
  status: { type: String, enum: ['planning', 'upcoming', 'ongoing', 'completed', 'cancelled'], default: 'planning' },
  budget: { type: Number, default: 0 },
  days: [daySchema],
  tags: [{ type: String }],
  isPublic: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Trip', tripSchema);
