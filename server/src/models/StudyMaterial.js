const mongoose = require('mongoose');

const StudyMaterialSchema = new mongoose.Schema({
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  topic: { type: String, default: '' },
  fileUrl: { type: String, required: true },
  fileName: { type: String, required: true },
  fileType: { type: String, default: null },
  fileSize: { type: Number, default: null },
  downloadCount: { type: Number, default: 0 },
}, { timestamps: true });

StudyMaterialSchema.index({ subjectId: 1 });

module.exports = mongoose.model('StudyMaterial', StudyMaterialSchema);
