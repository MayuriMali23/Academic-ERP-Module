const mongoose = require('mongoose');

const StudentProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  currentSemester: { type: Number, default: 1, min: 1 },
  academicYear: { type: String, default: '' },
  address: { type: String, default: '' },
  dateOfBirth: { type: Date, default: null },
  guardianName: { type: String, default: '' },
  guardianPhone: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('StudentProfile', StudentProfileSchema);
