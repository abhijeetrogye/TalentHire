const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const User = require('../models/User');
const JobPost = require('../models/JobPost');
const Application = require('../models/Application');

router.get('/stats', auth, permit('admin'), async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalCompanies = await User.countDocuments({ role: 'company' });
    const totalJobs = await JobPost.countDocuments();
    
    // Placements: where application status is 'accepted'
    const totalPlacements = await Application.countDocuments({ status: 'accepted' });
    
    // Recent Job Listings
    const recentJobs = await JobPost.find()
      .populate('company', 'name location')
      .sort({ createdAt: -1 })
      .limit(5);

    // Transforming recent jobs for UI
    const transformedJobs = recentJobs.map(job => ({
      id: job._id.toString(),
      title: job.title,
      company: job.company ? job.company.name : 'Unknown',
      location: job.company ? job.company.location : 'Unknown',
      applicants: 0 // Mocking applicants count for speed
    }));

    res.json({
      totalStudents,
      totalCompanies,
      totalJobs,
      totalPlacements,
      avgMatchScore: 85, // Mock AI Match score aggregate
      recentJobs: transformedJobs
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

// Get all users
router.get('/users', auth, permit('admin'), async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// Delete a user (and associated data)
router.delete('/users/:id', auth, permit('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.role === 'company') {
      // Find all jobs by company to cascade apply
      const jobs = await JobPost.find({ company: user._id });
      const jobIds = jobs.map(j => j._id);
      await Application.deleteMany({ job: { $in: jobIds } });
      await JobPost.deleteMany({ company: user._id });
    } else if (user.role === 'student') {
      await Application.deleteMany({ applicant: user._id });
    }

    await User.findByIdAndDelete(user._id);
    res.json({ message: 'User successfully permanently deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error deleting user' });
  }
});

// Delete any job
router.delete('/jobs/:id', auth, permit('admin'), async (req, res) => {
  try {
    await Application.deleteMany({ job: req.params.id });
    const job = await JobPost.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json({ message: 'Job successfully permanently deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error deleting job' });
  }
});

module.exports = router;
