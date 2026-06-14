const ExamResult = require('../models/ExamResult');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { sendResultNotification } = require('../services/emailService');
const { sendResultWA } = require('../services/whatsappService');

exports.getResults = async (req, res, next) => {
  try {
    const { studentId, semester, isPublished } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (semester) filter.semester = Number(semester);
    if (req.user.role === 'STUDENT') { filter.studentId = req.user._id; filter.isPublished = true; }
    if (isPublished !== undefined) filter.isPublished = isPublished === 'true';

    const results = await ExamResult.find(filter)
      .populate('subjectId', 'name code credits')
      .populate('studentId', 'fullName studentId')
      .sort({ semester: 1 });
    res.json({ success: true, data: results });
  } catch (err) { next(err); }
};

exports.enterResult = async (req, res, next) => {
  try {
    const result = await ExamResult.findOneAndUpdate(
      { studentId: req.body.studentId, subjectId: req.body.subjectId, examType: req.body.examType, academicYear: req.body.academicYear },
      { ...req.body, enteredBy: req.user._id },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

exports.publishResults = async (req, res, next) => {
  try {
    const { semester, academicYear } = req.body;
    await ExamResult.updateMany({ semester, academicYear }, { isPublished: true });

    // Notify students
    const students = await User.find({ role: 'STUDENT', isActive: true });
    await Notification.insertMany(students.map(s => ({
      userId: s._id,
      title: `🎓 Semester ${semester} Results Published!`,
      message: `Your results for ${academicYear} are now available.`,
      type: 'result',
      link: '/student/results',
    })));

    // Email & WhatsApp
    for (const s of students) {
      await sendResultNotification(s, semester, academicYear);
      if (s.phone) await sendResultWA(s, semester);
    }

    res.json({ success: true, message: `Results published for Semester ${semester}` });
  } catch (err) { next(err); }
};

exports.deleteResult = async (req, res, next) => {
  try {
    await ExamResult.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Result deleted' });
  } catch (err) { next(err); }
};
