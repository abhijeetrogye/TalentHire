const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Bookmark = require('../models/Bookmark');

// Get all bookmarks for current user
router.get('/', auth, async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user.id }).populate({
      path: 'job',
      populate: { path: 'company', select: 'name location' }
    });
    res.json(bookmarks);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Toggle bookmark (add/remove)
router.post('/toggle', auth, async (req, res) => {
  try {
    const { jobId } = req.body;
    const existing = await Bookmark.findOne({ user: req.user.id, job: jobId });
    
    if (existing) {
      await existing.deleteOne();
      return res.json({ bookmarked: false });
    }
    
    await Bookmark.create({ user: req.user.id, job: jobId });
    res.json({ bookmarked: true });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Check if a job is bookmarked
router.get('/check/:jobId', auth, async (req, res) => {
  try {
    const exists = await Bookmark.findOne({ user: req.user.id, job: req.params.jobId });
    res.json({ bookmarked: !!exists });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
