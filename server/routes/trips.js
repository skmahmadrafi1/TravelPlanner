import express from 'express';
import Trip from '../models/Trip.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/trips - user's trips
router.get('/', protect, async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user._id }).populate('destination', 'name country images').sort({ createdAt: -1 });
    res.json({ success: true, trips });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/trips - create trip
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, destinationId, startDate, endDate, numberOfDays, travelers, budget } = req.body;
    const days = Array.from({ length: numberOfDays || 1 }, (_, i) => ({
      dayNumber: i + 1,
      title: `Day ${i + 1}`,
      activities: [],
    }));
    const trip = await Trip.create({
      user: req.user._id,
      destination: destinationId || undefined,
      title, description, startDate, endDate, numberOfDays, travelers, budget, days,
    });
    res.status(201).json({ success: true, trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/trips/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id).populate('destination', 'name country images coordinates');
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/trips/:id - update trip
router.put('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    Object.assign(trip, req.body);
    await trip.save();
    res.json({ success: true, trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/trips/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await trip.deleteOne();
    res.json({ success: true, message: 'Trip deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/trips/:id/activity - add activity to a day
router.post('/:id/activity', protect, async (req, res) => {
  try {
    const { dayNumber, activity } = req.body;
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    const day = trip.days.find(d => d.dayNumber === dayNumber);
    if (!day) return res.status(404).json({ success: false, message: 'Day not found' });
    day.activities.push(activity);
    await trip.save();
    res.json({ success: true, trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
