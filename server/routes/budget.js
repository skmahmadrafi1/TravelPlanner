import express from 'express';
import Budget from '../models/Budget.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/budget - user budgets
router.get('/', protect, async (req, res) => {
  try {
    const budgets = await Budget.find({ user: req.user._id }).populate('trip', 'title').sort({ createdAt: -1 });
    res.json({ success: true, budgets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/budget
router.post('/', protect, async (req, res) => {
  try {
    const budget = await Budget.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, budget });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/budget/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget) return res.status(404).json({ success: false, message: 'Budget not found' });
    const totalSpent = budget.expenses.reduce((sum, e) => sum + e.amount, 0);
    res.json({ success: true, budget, totalSpent, remaining: budget.totalBudget - totalSpent });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/budget/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const budget = await Budget.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, budget });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/budget/:id/expense
router.post('/:id/expense', protect, async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget) return res.status(404).json({ success: false, message: 'Budget not found' });
    budget.expenses.push(req.body);
    await budget.save();
    const totalSpent = budget.expenses.reduce((sum, e) => sum + e.amount, 0);
    res.json({ success: true, budget, totalSpent, remaining: budget.totalBudget - totalSpent });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/budget/:id/expense/:expenseId
router.delete('/:id/expense/:expenseId', protect, async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    budget.expenses = budget.expenses.filter(e => e._id.toString() !== req.params.expenseId);
    await budget.save();
    res.json({ success: true, budget });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
