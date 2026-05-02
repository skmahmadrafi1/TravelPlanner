import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/wishlist
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json({ success: true, wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/wishlist/:destinationId - toggle
router.post('/:destinationId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const destId = req.params.destinationId;
    const isInWishlist = user.wishlist.includes(destId);
    if (isInWishlist) {
      user.wishlist = user.wishlist.filter(id => id.toString() !== destId);
    } else {
      user.wishlist.push(destId);
    }
    await user.save();
    res.json({ success: true, inWishlist: !isInWishlist, wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
