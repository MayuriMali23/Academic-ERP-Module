const Subject = require('../models/Subject');

exports.getSubjects = async (req, res, next) => {
  try {
    const { courseId, semester } = req.query;
    const filter = {};
    if (courseId) filter.courseId = courseId;
    if (semester) filter.semester = Number(semester);
    const subjects = await Subject.find(filter)
      .populate('courseId', 'name code')
      .populate('facultyId', 'fullName email')
      .sort({ semester: 1, name: 1 });

    const flattened = subjects.map(s => {
      const obj = s.toObject();
      return {
        ...obj,
        courseName: s.courseId?.name,
        courseCode: s.courseId?.code,
        facultyName: s.facultyId?.fullName
      };
    });

    res.json({ success: true, data: flattened });
  } catch (err) { next(err); }
};

exports.createSubject = async (req, res, next) => {
  try {
    const subject = await Subject.create(req.body);
    res.status(201).json({ success: true, data: subject });
  } catch (err) { next(err); }
};

exports.updateSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.json({ success: true, data: subject });
  } catch (err) { next(err); }
};

exports.deleteSubject = async (req, res, next) => {
  try {
    await Subject.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Subject deleted' });
  } catch (err) { next(err); }
};

exports.getMySubjects = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'FACULTY') {
      filter.facultyId = req.user.id;
    } else if (req.user.role === 'STUDENT') {
      const StudentProfile = require('../models/StudentProfile');
      const profile = await StudentProfile.findOne({ userId: req.user.id });
      if (profile) {
        filter.courseId = profile.courseId;
        filter.semester = profile.currentSemester;
      }
    }

    const subjects = await Subject.find(filter)
      .populate('courseId', 'name code')
      .populate('facultyId', 'fullName email')
      .sort({ semester: 1, name: 1 });

    res.json({ success: true, data: subjects });
  } catch (err) { next(err); }
};
