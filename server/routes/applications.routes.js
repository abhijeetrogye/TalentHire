const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const applicationController = require('../controllers/application.controller');

router.post('/', auth, permit('student'), applicationController.applyToJob);
router.get('/', auth, permit('student', 'company'), applicationController.getApplications);
router.put('/:id/status', auth, permit('company'), applicationController.updateApplicationStatus);

module.exports = router;
