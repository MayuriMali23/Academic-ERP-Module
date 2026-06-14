const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  title: { type: String, required: true, trim: true },
  instructions: { type: String, default: '' },
  totalMarks: { type: Number, required: true },
  fileUrl: { type: String, default: null },
  fileName: { type: String, default: null },
  status: { type: String, enum: ['draft', 'published', 'closed'], default: 'draft' },
  deadline: { type: Date, required: true },
  allowLate: { type: Boolean, default: false },
}, { timestamps: true });

AssignmentSchema.index({ subjectId: 1 });
AssignmentSchema.index({ deadline: 1 });

module.exports = mongoose.model('Assignment', AssignmentSchema);
