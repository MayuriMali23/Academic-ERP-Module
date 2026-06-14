const mongoose = require('mongoose');

const ExamResultSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  examType: { type: String, enum: ['mid_sem', 'end_sem', 'supplementary'], required: true },
  maxMarks: { type: Number, required: true },
  obtainedMarks: { type: Number, default: null },
  grade: { type: String, enum: ['O', 'A+', 'A', 'B+', 'B', 'C', 'F', null], default: null },
  gradePoints: { type: Number, default: null },
  semester: { type: Number, required: true },
  academicYear: { type: String, required: true },
  isPublished: { type: Boolean, default: false },
  enteredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

ExamResultSchema.index({ studentId: 1, semester: 1 });

module.exports = mongoose.model('ExamResult', ExamResultSchema);
