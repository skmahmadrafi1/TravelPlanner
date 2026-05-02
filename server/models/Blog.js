import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  author: { type: String, required: true },
  authorAvatar: { type: String, default: '' },
  category: { type: String, enum: ['travel-tips', 'destination-guide', 'budget-travel', 'adventure', 'food', 'culture'], default: 'destination-guide' },
  content: { type: String, required: true },
  excerpt: { type: String, default: '' },
  image: { type: String, default: '' },
  tags: [{ type: String }],
  readTime: { type: Number, default: 5 }, // minutes
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true },
  destination: { type: String, default: '' },
}, { timestamps: true });

blogSchema.pre('save', function (next) {
  if (!this.slug) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

export default mongoose.model('Blog', blogSchema);
