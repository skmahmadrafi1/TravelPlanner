import express from 'express';
import Blog from '../models/Blog.js';

const router = express.Router();

// GET /api/blog
router.get('/', async (req, res) => {
  try {
    const { category, page = 1, limit = 9 } = req.query;
    const query = { isPublished: true };
    if (category && category !== 'all') query.category = category;
    const total = await Blog.countDocuments(query);
    const posts = await Blog.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, total, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/blog/:slug
router.get('/:slug', async (req, res) => {
  try {
    const post = await Blog.findOneAndUpdate(
      { slug: req.params.slug, isPublished: true },
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, post });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
