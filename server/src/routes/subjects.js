const express = require('express');
const router = express.Router();
const { getSubjects, createSubject, updateSubject, deleteSubject, getMySubjects } = require('../controllers/subjectController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/my', getMySubjects);
router.get('/', getSubjects);
router.post('/', authorize('ADMIN'), createSubject);
router.put('/:id', authorize('ADMIN', 'FACULTY'), updateSubject);
router.delete('/:id', authorize('ADMIN'), deleteSubject);

module.exports = router;
