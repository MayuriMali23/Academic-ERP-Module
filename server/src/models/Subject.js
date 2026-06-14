const mongoose = require('mongoose');

const SubjectSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  semester: { type: Number, required: true, min: 1 },
  credits: { type: Number, required: true, min: 1 },
  type: { type: String, enum: ['core', 'elective', 'lab', 'project'], default: 'core' },
  maxInternalMarks: { type: Number, default: 40 },
  maxExternalMarks: { type: Number, default: 60 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

SubjectSchema.index({ courseId: 1, semester: 1 });

module.exports = mongoose.model('Subject', SubjectSchema);
