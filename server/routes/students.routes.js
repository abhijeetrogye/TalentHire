const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const upload = require('../middleware/upload');
const studentController = require('../controllers/student.controller');

router.get('/me', auth, permit('student'), studentController.getProfile);
router.put('/me', auth, permit('student'), studentController.updateProfile);
router.post('/upload-resume', auth, permit('student'), upload.single('resume'), studentController.uploadResume);

module.exports = router;
