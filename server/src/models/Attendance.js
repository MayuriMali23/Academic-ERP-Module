const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  records: [{
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['present', 'absent', 'leave'], required: true },
  }],
  totalPresent: { type: Number, default: 0 },
  totalAbsent: { type: Number, default: 0 },
}, { timestamps: true });

// One attendance per subject per date
AttendanceSchema.index({ subjectId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
