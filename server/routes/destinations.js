import express from 'express';
import Destination from '../models/Destination.js';
import Review from '../models/Review.js';

const router = express.Router();

// GET /api/destinations - list with search & filter
router.get('/', async (req, res) => {
  try {
    const { q, category, minPrice, maxPrice, minRating, sort, page = 1, limit = 12 } = req.query;
    const query = { isActive: true };

    if (q) query.$text = { $search: q };
    if (category) query.category = { $in: category.split(',') };
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
    }
    if (minRating) query.rating = { $gte: Number(minRating) };

    let sortObj = { rating: -1 };
    if (sort === 'price_asc') sortObj = { pricePerDay: 1 };
    else if (sort === 'price_desc') sortObj = { pricePerDay: -1 };
    else if (sort === 'rating') sortObj = { rating: -1 };
    else if (sort === 'popular') sortObj = { reviewCount: -1 };

    const total = await Destination.countDocuments(query);
    const destinations = await Destination.find(query)
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / limit), destinations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/destinations/trending - top 6 by rating
router.get('/trending', async (req, res) => {
  try {
    const destinations = await Destination.find({ isActive: true }).sort({ rating: -1 }).limit(6);
    res.json({ success: true, destinations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/destinations/:id
router.get('/:id', async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) return res.status(404).json({ success: false, message: 'Destination not found' });
    const reviews = await Review.find({ destination: req.params.id }).populate('user', 'name avatar').limit(10).sort({ createdAt: -1 });
    res.json({ success: true, destination, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
