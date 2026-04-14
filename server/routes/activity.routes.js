const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const ActivityLog = require('../models/ActivityLog');

// Log an activity (called internally or by middleware)
const logActivity = async (userId, action, target = '', details = '', ip = '') => {
  try {
    await ActivityLog.create({ user: userId, action, target, details, ip });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};

// Get activity logs (admin only or own logs)
router.get('/', auth, async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { user: req.user.id };
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      ActivityLog.find(query)
        .populate('user', 'email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ActivityLog.countDocuments(query)
    ]);

    res.json({ logs, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
module.exports.logActivity = logActivity;
