const StudyMaterial = require('../models/StudyMaterial');
const Subject = require('../models/Subject');

exports.getMaterials = async (req, res, next) => {
  try {
    const { subjectId } = req.query;
    const filter = {};
    if (subjectId) {
      filter.subjectId = subjectId;
    } else if (req.user.role === 'STUDENT') {
      const StudentProfile = require('../models/StudentProfile');
      const profile = await StudentProfile.findOne({ userId: req.user.id });
      
      if (profile && profile.courseId) {
        const subjects = await Subject.find({ 
          courseId: profile.courseId, 
          semester: profile.currentSemester 
        });
        filter.subjectId = { $in: subjects.map(s => s._id) };
      } else {
        return res.json({ success: true, data: [] });
      }
    }

    const materials = await StudyMaterial.find(filter)
      .populate('subjectId', 'name code')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: materials });
  } catch (err) { next(err); }
};

exports.getMyMaterials = async (req, res, next) => {
  try {
    const materials = await StudyMaterial.find({ facultyId: req.user.id })
      .populate('subjectId', 'name code')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: materials });
  } catch (err) { next(err); }
};

exports.uploadMaterial = async (req, res, next) => {
  try {
    let data = req.body;
    if (req.body.data && typeof req.body.data === 'string') {
      try {
        data = JSON.parse(req.body.data);
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid JSON in data field' });
      }
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    const payload = {
      ...data,
      facultyId: req.user.id,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
    };

    const material = await StudyMaterial.create(payload);
    res.status(201).json({ success: true, data: material });
  } catch (err) { next(err); }
};

exports.deleteMaterial = async (req, res, next) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) return res.status(404).json({ success: false, message: 'Material not found' });

    // Only creator or admin can delete
    if (material.facultyId.toString() !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await StudyMaterial.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Material deleted' });
  } catch (err) { next(err); }
};
