const express = require('express');
const router = express.Router();
const { 
  getAssignments, 
  getAssignment,
  getStudentAssignments, 
  createAssignment, 
  updateAssignment, 
  deleteAssignment, 
  getSubmissions, 
  gradeSubmission,
  publishAssignment,
  closeAssignment
} = require('../controllers/assignmentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.get('/', getAssignments);
router.get('/my', getAssignments);
router.get('/student', getStudentAssignments);
router.get('/:id', getAssignment);
router.post('/', authorize('FACULTY', 'ADMIN'), upload.single('file'), createAssignment);
router.put('/:id', authorize('FACULTY', 'ADMIN'), upload.single('file'), updateAssignment);
router.delete('/:id', authorize('FACULTY', 'ADMIN'), deleteAssignment);
router.get('/:id/submissions', authorize('FACULTY', 'ADMIN'), getSubmissions);
router.put('/submissions/:submissionId/grade', authorize('FACULTY', 'ADMIN'), gradeSubmission);

// Status updates
router.post('/:id/publish', authorize('FACULTY', 'ADMIN'), publishAssignment);
router.post('/:id/close', authorize('FACULTY', 'ADMIN'), closeAssignment);

module.exports = router;
