const mongoose = require('mongoose');

const DocumentRequestSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  documentType: {
    type: String,
    enum: ['BONAFIDE', 'FEE_RECEIPT', 'TC', 'LC', 'MIGRATION', 'CHARACTER', 'MARKSHEET', 'EXAM_HALL_TICKET'],
    required: true,
  },
  reason: { type: String, required: true, minlength: 10 },
  status: {
    type: String,
    enum: ['PENDING', 'RECEIVED', 'APPROVED', 'REJECTED'],
    default: 'PENDING',
  },
  adminNote: { type: String, default: '' },
  pdfPath: { type: String, default: null }, // path to generated PDF
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  processedAt: { type: Date, default: null },
  emailSent: { type: Boolean, default: false },
}, { timestamps: true });

DocumentRequestSchema.index({ studentId: 1 });
DocumentRequestSchema.index({ status: 1 });

module.exports = mongoose.model('DocumentRequest', DocumentRequestSchema);
