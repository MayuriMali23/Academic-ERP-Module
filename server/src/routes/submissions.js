const express = require('express');
const router = express.Router();
const {
  submitAssignment,
  getMySubmissions,
  getMySubmissionForAssignment,
  getSubmissionsForAssignment,
  gradeSubmission
} = require('../controllers/submissionController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// All submission routes require authentication
router.use(protect);

// Student routes
router.post('/assignments/:assignmentId', authorize('STUDENT'), upload.single('file'), submitAssignment);
router.get('/my', authorize('STUDENT'), getMySubmissions);
router.get('/assignments/:assignmentId/mine', authorize('STUDENT'), getMySubmissionForAssignment);

// Faculty & Admin routes
router.get('/assignments/:assignmentId', authorize('FACULTY', 'ADMIN'), getSubmissionsForAssignment);
router.post('/:submissionId/grade', authorize('FACULTY', 'ADMIN'), gradeSubmission);

module.exports = router;
