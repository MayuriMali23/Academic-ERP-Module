const express = require('express');
const router = express.Router();
const { getFees, createFee, updateFee, deleteFee, sendReminders } = require('../controllers/feeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getFees);
router.post('/', authorize('ADMIN'), createFee);
router.put('/:id', authorize('ADMIN'), updateFee);
router.delete('/:id', authorize('ADMIN'), deleteFee);
router.post('/send-reminders', authorize('ADMIN'), sendReminders);

module.exports = router;
