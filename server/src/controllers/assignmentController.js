const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Notification = require('../models/Notification');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');

exports.getAssignments = async (req, res, next) => {
  try {
    const { subjectId, status } = req.query;
    const filter = {};
    if (subjectId) filter.subjectId = subjectId;
    if (status) filter.status = status;
    
    // Faculty only see their own assignments
    if (req.user.role === 'FACULTY') {
      filter.facultyId = req.user.id;
    }

    const assignments = await Assignment.find(filter)
      .populate('subjectId', 'name code')
      .populate('facultyId', 'fullName')
      .sort({ createdAt: -1 }); // Newest first for history

    const data = await Promise.all(assignments.map(async (a) => {
      const totalSubmissions = await Submission.countDocuments({ assignmentId: a._id });
      const gradedSubmissions = await Submission.countDocuments({ assignmentId: a._id, status: 'graded' });
      const pendingSubmissions = totalSubmissions - gradedSubmissions;
      
      return {
        ...a.toObject(),
        id: a._id,
        subjectName: a.subjectId?.name,
        subjectCode: a.subjectId?.code,
        facultyName: a.facultyId?.fullName,
        totalSubmissions,
        gradedSubmissions,
        pendingSubmissions
      };
    }));

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.getAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('subjectId', 'name code semester')
      .populate('facultyId', 'fullName');
      
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
    
    const totalSubmissions = await Submission.countDocuments({ assignmentId: assignment._id });
    const gradedSubmissions = await Submission.countDocuments({ assignmentId: assignment._id, status: 'graded' });
    const pendingSubmissions = totalSubmissions - gradedSubmissions;

    res.json({ 
      success: true, 
      data: {
        ...assignment.toObject(),
        id: assignment._id,
        subjectName: assignment.subjectId?.name,
        subjectCode: assignment.subjectId?.code,
        subjectSemester: assignment.subjectId?.semester,
        facultyName: assignment.facultyId?.fullName,
        totalSubmissions,
        gradedSubmissions,
        pendingSubmissions
      } 
    });
  } catch (err) { next(err); }
};

exports.getStudentAssignments = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user.id });
    if (!profile || !profile.courseId) {
      return res.json({ success: true, data: [] });
    }

    const Subject = require('../models/Subject');
    // Find subjects for this course and semester
    const subjects = await Subject.find({ 
      courseId: profile.courseId, 
      semester: profile.currentSemester,
      isActive: true 
    });
    const subjectIds = subjects.map(s => s._id);

    // Find published assignments for these subjects
    const assignments = await Assignment.find({
      subjectId: { $in: subjectIds },
      status: 'published'
    })
    .populate('subjectId', 'name code semester')
    .populate('facultyId', 'fullName')
    .sort({ deadline: 1 });

    // Check submissions for each assignment
    const data = await Promise.all(assignments.map(async (a) => {
      const submission = await Submission.findOne({ 
        assignmentId: a.id, 
        studentId: req.user.id 
      });
      
      return {
        ...a.toObject(),
        id: a._id,
        subjectName: a.subjectId?.name,
        subjectCode: a.subjectId?.code,
        subjectSemester: a.subjectId?.semester,
        facultyName: a.facultyId?.fullName,
        submitted: !!submission,
        hasSubmitted: !!submission,
        submissionStatus: submission?.status,
        obtainedMarks: submission?.obtainedMarks,
        graded: submission?.status === 'graded'
      };
    }));

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.createAssignment = async (req, res, next) => {
  try {
    let data = req.body;
    // If sent as multipart/form-data with a JSON blob in 'data' field
    if (req.body.data && typeof req.body.data === 'string') {
      try {
        data = JSON.parse(req.body.data);
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid JSON in data field' });
      }
    }

    const payload = {
      ...data,
      facultyId: req.user.id
    };

    if (req.file) {
      payload.fileUrl = `/uploads/${req.file.filename}`;
      payload.fileName = req.file.originalname;
    }

    const assignment = await Assignment.create(payload);

    // Notify students if published
    if (payload.status === 'published') {
      const Subject = require('../models/Subject');
      const subject = await Subject.findById(payload.subjectId);
      const profiles = await StudentProfile.find({ courseId: subject?.courseId });
      const studentIds = profiles.map(p => p.userId);
      if (studentIds.length > 0) {
        await Notification.insertMany(studentIds.map(id => ({
          userId: id,
          title: `📝 New Assignment: ${assignment.title}`,
          message: `Due: ${new Date(assignment.deadline).toLocaleDateString('en-IN')}`,
          type: 'assignment',
          link: '/student/assignments',
        })));
      }
    }

    res.status(201).json({ success: true, data: assignment });
  } catch (err) { next(err); }
};

exports.updateAssignment = async (req, res, next) => {
  try {
    let data = req.body;
    if (req.body.data && typeof req.body.data === 'string') {
      try {
        data = JSON.parse(req.body.data);
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid JSON in data field' });
      }
    }

    if (req.file) {
      data.fileUrl = `/uploads/${req.file.filename}`;
      data.fileName = req.file.originalname;
    }

    const assignment = await Assignment.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
    res.json({ success: true, data: assignment });
  } catch (err) { next(err); }
};

exports.deleteAssignment = async (req, res, next) => {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Assignment deleted' });
  } catch (err) { next(err); }
};

exports.getSubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ assignmentId: req.params.id })
      .populate('studentId', 'fullName studentId email');
    
    const mapped = submissions.map(s => {
      const obj = s.toObject();
      return {
        ...obj,
        studentName: s.studentId?.fullName || 'Student',
        enrollmentNumber: s.studentId?.studentId || '-',
        rollNumber: s.studentId?.studentId || '-',
        studentRollNo: s.studentId?.studentId || '-'
      };
    });

    res.json({ success: true, data: mapped });
  } catch (err) { next(err); }
};

exports.gradeSubmission = async (req, res, next) => {
  try {
    const { obtainedMarks, feedback } = req.body;
    const submission = await Submission.findByIdAndUpdate(
      req.params.submissionId,
      { obtainedMarks, feedback, status: 'graded', gradedAt: new Date(), gradedBy: req.user.id },
      { new: true }
    );
    res.json({ success: true, data: submission });
  } catch (err) { next(err); }
};

exports.publishAssignment = async (req, res, next) => {
  try {
    const a = await Assignment.findByIdAndUpdate(req.params.id, { status: 'published' }, { new: true });
    if (!a) return res.status(404).json({ success: false, message: 'Assignment not found' });
    res.json({ success: true, data: a });
  } catch (err) { next(err); }
};

exports.closeAssignment = async (req, res, next) => {
  try {
    const a = await Assignment.findByIdAndUpdate(req.params.id, { status: 'closed' }, { new: true });
    if (!a) return res.status(404).json({ success: false, message: 'Assignment not found' });
    res.json({ success: true, data: a });
  } catch (err) { next(err); }
};
