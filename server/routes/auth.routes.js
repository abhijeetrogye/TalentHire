const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { logActivity } = require('./activity.routes');

router.post('/register', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    user = new User({ email, password, role });
    
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    const payload = { id: user.id, role: user.role, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });

    res.json({ token, user: payload });
    logActivity(user.id, 'register', 'auth', `New ${role} account created`);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const payload = { id: user.id, role: user.role, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });

    res.json({ token, user: payload });
    logActivity(user.id, 'login', 'auth', 'User logged in');
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

const { auth } = require('../middleware/auth');
const Application = require('../models/Application');
const JobPost = require('../models/JobPost');
const Company = require('../models/Company');

// Change password
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete account (cascading)
router.delete('/delete-account', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Delete associated data
    await Application.deleteMany({ student: userId });
    const company = await Company.findOne({ user: userId });
    if (company) {
      const companyJobs = await JobPost.find({ company: company._id });
      const jobIds = companyJobs.map(j => j._id);
      await Application.deleteMany({ job: { $in: jobIds } });
      await JobPost.deleteMany({ company: company._id });
      await Company.deleteOne({ _id: company._id });
    }
    await User.findByIdAndDelete(userId);

    res.json({ message: 'Account deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
