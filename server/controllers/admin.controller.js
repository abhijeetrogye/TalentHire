const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Company = require('../models/Company');
const JobPost = require('../models/JobPost');
const Application = require('../models/Application');
const Interview = require('../models/Interview');

exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await StudentProfile.countDocuments();
    const totalCompanies = await Company.countDocuments();
    const totalJobs = await JobPost.countDocuments();
    const totalApplications = await Application.countDocuments();

    const recentJobs = await JobPost.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('company', 'name location');

    const placements = await Application.countDocuments({ status: 'Accepted' });

    // Aggregate match scores from applications
    const apps = await Application.find();
    const sumMatch = apps.reduce((acc, cur) => acc + (cur.aiMatchScore || 0), 0);
    const avgMatchScore = apps.length ? Math.round(sumMatch / apps.length) : 0;

    res.json({
      totalUsers,
      totalStudents,
      totalCompanies,
      totalJobs,
      totalApplications,
      totalPlacements: placements,
      avgMatchScore,
      recentJobs: recentJobs.map(j => ({
        id: j._id,
        title: j.title,
        company: j.company?.name || 'Unknown',
        location: j.company?.location || 'Unknown',
        applicants: j.applicants || 0
      }))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Server error' });
  }
};
