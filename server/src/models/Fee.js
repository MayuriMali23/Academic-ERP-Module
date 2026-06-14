const mongoose = require('mongoose');

const FeeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  amount: { type: Number, required: true },
  amountPaid: { type: Number, default: 0 },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['PENDING', 'PARTIAL', 'PAID'], default: 'PENDING' },
  reminderSent: { type: Boolean, default: false },
}, { timestamps: true });

FeeSchema.index({ studentId: 1 });
FeeSchema.index({ dueDate: 1 });

module.exports = mongoose.model('Fee', FeeSchema);
