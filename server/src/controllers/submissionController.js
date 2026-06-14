const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');

// @desc    Submit or resubmit an assignment
// @route   POST /api/submissions/assignments/:assignmentId
// @access  Private (Student)
exports.submitAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    if (assignment.status !== 'published') {
      return res.status(400).json({ success: false, message: 'Submissions are not accepted for this assignment' });
    }

    const isDeadlinePassed = new Date(assignment.deadline) < new Date();
    if (isDeadlinePassed && !assignment.allowLate) {
      return res.status(400).json({ success: false, message: 'Deadline passed. Submissions are closed.' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF file' });
    }

    let submission = await Submission.findOne({
      assignmentId: assignment._id,
      studentId: req.user.id
    });

    if (submission && submission.status === 'graded') {
      return res.status(400).json({ success: false, message: 'Cannot resubmit a graded assignment' });
    }

    const submissionData = {
      assignmentId: assignment._id,
      studentId: req.user.id,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      isLate: isDeadlinePassed,
      submittedAt: new Date(),
      status: 'submitted'
    };

    if (submission) {
      // Update existing submission
      submission = await Submission.findByIdAndUpdate(submission._id, submissionData, { new: true });
    } else {
      // Create new submission
      submission = await Submission.create(submissionData);
    }

    res.status(200).json({ success: true, data: submission });
  } catch (err) {
    next(err);
  }
};

// @desc    Get student's own submissions
// @route   GET /api/submissions/my
// @access  Private (Student)
exports.getMySubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ studentId: req.user.id })
      .populate('assignmentId')
      .sort({ submittedAt: -1 });
    res.json({ success: true, data: submissions });
  } catch (err) {
    next(err);
  }
};

// @desc    Get student's own submission for a specific assignment
// @route   GET /api/submissions/assignments/:assignmentId/mine
// @access  Private (Student)
exports.getMySubmissionForAssignment = async (req, res, next) => {
  try {
    const submission = await Submission.findOne({
      assignmentId: req.params.assignmentId,
      studentId: req.user.id
    });
    if (!submission) {
      return res.status(404).json({ success: false, message: 'No submission found' });
    }
    res.json({ success: true, data: submission });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all submissions for an assignment
// @route   GET /api/submissions/assignments/:assignmentId
// @access  Private (Faculty/Admin)
exports.getSubmissionsForAssignment = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ assignmentId: req.params.assignmentId })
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
  } catch (err) {
    next(err);
  }
};

// @desc    Grade a student submission
// @route   POST /api/submissions/:submissionId/grade
// @access  Private (Faculty/Admin)
exports.gradeSubmission = async (req, res, next) => {
  try {
    const { obtainedMarks, feedback } = req.body;
    const submission = await Submission.findByIdAndUpdate(
      req.params.submissionId,
      { obtainedMarks, feedback, status: 'graded', gradedAt: new Date(), gradedBy: req.user.id },
      { new: true }
    );
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }
    res.json({ success: true, data: submission });
  } catch (err) {
    next(err);
  }
};
