import express from 'express';
import Review from '../models/Review.js';
import Destination from '../models/Destination.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// POST /api/reviews
router.post('/', protect, async (req, res) => {
  try {
    const existing = await Review.findOne({ user: req.user._id, destination: req.body.destination });
    if (existing) return res.status(400).json({ success: false, message: 'You already reviewed this destination' });
    const review = await Review.create({ ...req.body, user: req.user._id });
    // Update destination average rating
    const reviews = await Review.find({ destination: req.body.destination });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Destination.findByIdAndUpdate(req.body.destination, { rating: Math.round(avgRating * 10) / 10, reviewCount: reviews.length });
    await review.populate('user', 'name avatar');
    res.status(201).json({ success: true, review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/reviews/destination/:id
router.get('/destination/:id', async (req, res) => {
  try {
    const reviews = await Review.find({ destination: req.params.id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/reviews/:id/helpful
router.put('/:id/helpful', protect, async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { $inc: { helpfulCount: 1 } }, { new: true });
    res.json({ success: true, review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
