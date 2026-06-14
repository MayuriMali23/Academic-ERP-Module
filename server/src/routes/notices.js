const express = require('express');
const router = express.Router();
const { getNotices, createNotice, updateNotice, deleteNotice } = require('../controllers/noticeController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.get('/', getNotices);
router.post('/', authorize('ADMIN', 'FACULTY'), upload.single('file'), createNotice);
router.put('/:id', authorize('ADMIN', 'FACULTY'), updateNotice);
router.delete('/:id', authorize('ADMIN', 'FACULTY'), deleteNotice);

module.exports = router;
