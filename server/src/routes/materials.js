const express = require('express');
const router = express.Router();
const { getMaterials, getMyMaterials, uploadMaterial, deleteMaterial } = require('../controllers/materialController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/', getMaterials);
router.get('/my', authorize('FACULTY', 'ADMIN'), getMyMaterials);
router.post('/', authorize('FACULTY', 'ADMIN'), upload.single('file'), uploadMaterial);
router.delete('/:id', authorize('FACULTY', 'ADMIN'), deleteMaterial);

module.exports = router;
