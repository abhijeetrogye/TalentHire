const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');

exports.getProfile = async (req, res) => {
  try {
    let profile = await StudentProfile.findOne({ user: req.user.id }).populate('user', 'email role');
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json(profile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, education, skills } = req.body;
    let profile = await StudentProfile.findOne({ user: req.user.id });
    
    if (profile) {
      profile.name = name || profile.name;
      profile.education = education || profile.education;
      profile.skills = skills || profile.skills;
      if (req.body.placementScore !== undefined) {
        profile.predictedPlacementScore = req.body.placementScore;
      }
      await profile.save();
    } else {
      profile = new StudentProfile({
        user: req.user.id,
        name,
        education,
        skills
      });
      await profile.save();
    }
    
    res.json(profile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const resumeUrl = `/uploads/resumes/${req.file.filename}`;
    
    let profile = await StudentProfile.findOne({ user: req.user.id });
    if (!profile) {
      profile = new StudentProfile({ user: req.user.id, name: 'New Student' });
    }
    
    profile.resumeUrl = resumeUrl;
    await profile.save();
    
    res.json({ message: 'Resume uploaded successfully', resumeUrl, profile });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error uploading resume' });
  }
};
