const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const interviewController = require('../controllers/interview.controller');

router.post('/', auth, permit('company'), interviewController.scheduleInterview);
router.get('/', auth, permit('student', 'company', 'admin'), interviewController.getInterviews);

module.exports = router;
