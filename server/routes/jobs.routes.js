const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const jobController = require('../controllers/job.controller');

// Public or student access to view jobs
router.get('/', jobController.getAllJobs);
router.get('/:id', jobController.getJobById);

// Company access to manage their jobs
router.post('/', auth, permit('company'), jobController.createJob);
router.put('/:id', auth, permit('company', 'admin'), jobController.updateJob);
router.delete('/:id', auth, permit('company', 'admin'), jobController.deleteJob);

module.exports = router;
