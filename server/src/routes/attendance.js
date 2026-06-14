const express = require('express');
const router = express.Router();
const { markAttendance, getSubjectAttendance, getStudentAttendance, getStudentAttendanceById, getMySessions, getMyForSubject } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/', authorize('FACULTY', 'ADMIN'), markAttendance);
router.get('/my', authorize('STUDENT'), getStudentAttendance);
router.get('/my/sessions', authorize('STUDENT'), getMySessions);
router.get('/my-sessions', authorize('STUDENT'), getMySessions);
router.get('/my/:subjectId', authorize('STUDENT'), getMyForSubject);
router.get('/student', authorize('STUDENT'), getStudentAttendance);
router.get('/student/:studentId', authorize('ADMIN', 'FACULTY'), getStudentAttendanceById);
router.get('/subject/:subjectId', authorize('FACULTY', 'ADMIN'), getSubjectAttendance);

module.exports = router;
