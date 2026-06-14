const mongoose = require('mongoose');

const InternalMarkSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  component: { type: String, required: true }, // 'Assignment 1', 'Mid-Sem', 'Viva'
  maxMarks: { type: Number, required: true },
  obtainedMarks: { type: Number, default: null },
  enteredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  isLocked: { type: Boolean, default: false },
}, { timestamps: true });

InternalMarkSchema.index({ studentId: 1, subjectId: 1, component: 1 }, { unique: true });

module.exports = mongoose.model('InternalMark', InternalMarkSchema);
