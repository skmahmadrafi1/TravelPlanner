import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  category: { type: String, enum: ['accommodation', 'food', 'transport', 'activities', 'shopping', 'emergency', 'other'], default: 'other' },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  date: { type: Date, default: Date.now },
  paid: { type: Boolean, default: true },
});

const budgetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
  title: { type: String, required: true },
  totalBudget: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  allocations: {
    accommodation: { type: Number, default: 0 },
    food: { type: Number, default: 0 },
    transport: { type: Number, default: 0 },
    activities: { type: Number, default: 0 },
    shopping: { type: Number, default: 0 },
    emergency: { type: Number, default: 0 },
    other: { type: Number, default: 0 },
  },
  expenses: [expenseSchema],
}, { timestamps: true });

budgetSchema.virtual('totalSpent').get(function () {
  return this.expenses.reduce((sum, e) => sum + e.amount, 0);
});

budgetSchema.virtual('remaining').get(function () {
  return this.totalBudget - this.expenses.reduce((sum, e) => sum + e.amount, 0);
});

export default mongoose.model('Budget', budgetSchema);
