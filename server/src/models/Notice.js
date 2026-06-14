const mongoose = require('mongoose');

const NoticeSchema = new mongoose.Schema({
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  category: { type: String, enum: ['general', 'academic', 'event', 'urgent', 'exam', 'fee', 'result'], default: 'general' },
  targetAudience: { type: String, default: 'all' }, // 'all', 'students', 'faculty', or course code
  fileUrl: { type: String, default: null },
  fileName: { type: String, default: null },
  isPinned: { type: Boolean, default: false },
  isArchived: { type: Boolean, default: false },
  emailSent: { type: Boolean, default: false },
  whatsappSent: { type: Boolean, default: false },
}, { timestamps: true });

NoticeSchema.index({ createdAt: -1 });
NoticeSchema.index({ category: 1 });

module.exports = mongoose.model('Notice', NoticeSchema);
