const express = require('express');
const router = express.Router();
const { createRequest, getMyRequests, getAllRequests, processRequest, downloadDocument, getPendingCount, markAsReceived } = require('../controllers/documentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/pending-count', authorize('ADMIN'), getPendingCount);
router.post('/', authorize('STUDENT'), createRequest);
router.get('/my', authorize('STUDENT'), getMyRequests);
router.get('/', authorize('ADMIN'), getAllRequests);
router.patch('/:id/receive', authorize('ADMIN'), markAsReceived);
router.put('/:id/process', authorize('ADMIN'), processRequest);
router.get('/:id/download', downloadDocument);

module.exports = router;
