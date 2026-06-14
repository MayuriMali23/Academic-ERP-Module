const express = require('express');
const router = express.Router();
const { getUsers, getUser, updateUser, deleteUser, toggleActive, getStats, getFacultyWorkload, getStudentReport } = require('../controllers/userController');
const { getMe } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/me', getMe);
router.get('/stats', authorize('ADMIN'), getStats);
router.get('/faculty/workload', authorize('FACULTY'), getFacultyWorkload);
router.get('/student-report/:userId', authorize('FACULTY', 'ADMIN'), getStudentReport);
router.get('/', authorize('ADMIN', 'FACULTY'), getUsers);
router.get('/:id', getUser);
router.put('/:id', updateUser);
router.delete('/:id', authorize('ADMIN'), deleteUser);
router.put('/:id/toggle-active', authorize('ADMIN'), toggleActive);

module.exports = router;
