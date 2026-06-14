const express = require('express');
const router = express.Router();
const { getResults, enterResult, publishResults, deleteResult } = require('../controllers/examResultController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getResults);
router.post('/', authorize('ADMIN', 'FACULTY'), enterResult);
router.post('/publish', authorize('ADMIN'), publishResults);
router.delete('/:id', authorize('ADMIN'), deleteResult);

module.exports = router;
