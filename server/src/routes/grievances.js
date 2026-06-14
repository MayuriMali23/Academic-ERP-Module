const express = require('express');
const router = express.Router();
const { getGrievances, createGrievance, updateGrievance, deleteGrievance } = require('../controllers/grievanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getGrievances);
router.post('/', authorize('STUDENT'), createGrievance);
router.put('/:id', authorize('ADMIN'), updateGrievance);
router.delete('/:id', authorize('ADMIN'), deleteGrievance);

module.exports = router;
