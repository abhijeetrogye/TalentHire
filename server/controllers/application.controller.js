const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const JobPost = require('../models/JobPost');
const Company = require('../models/Company');
const { createNotification } = require('./notification.controller');

exports.applyToJob = async (req, res) => {
  try {
    const { jobId } = req.body;
    
    // Check if student exists
    const student = await StudentProfile.findOne({ user: req.user.id });
    if (!student) {
      return res.status(403).json({ message: 'Student profile required to apply' });
    }

    // Check if job exists
    const job = await JobPost.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if already applied
    const existingApp = await Application.findOne({ job: jobId, student: student._id });
    if (existingApp) {
      return res.status(400).json({ message: 'Already applied to this job' });
    }

    const application = new Application({
      job: jobId,
      student: student._id,
      status: 'pending',
      aiMatchScore: student.predictedPlacementScore || null
    });

    await application.save();

    // Notify the company owner about the new applicant
    const company = await Company.findById(job.company);
    if (company) {
      await createNotification({
        userId: company.user,
        title: 'New Applicant',
        message: `${student.name || 'A student'} applied to your "${job.title}" position.`,
        type: 'application',
        link: '/company/applicants'
      });
    }

    res.status(201).json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating application' });
  }
};

exports.getApplications = async (req, res) => {
  try {
    if (req.user.role === 'student') {
      const student = await StudentProfile.findOne({ user: req.user.id });
      if (!student) return res.json([]);
      const apps = await Application.find({ student: student._id })
        .populate({ path: 'job', populate: { path: 'company', select: 'name location' } });
      return res.json(apps);
    } 
    
    if (req.user.role === 'company') {
      const company = await Company.findOne({ user: req.user.id });
      if (!company) return res.json([]);
      
      // Get all jobs for this company
      const jobs = await JobPost.find({ company: company._id }).select('_id');
      const jobIds = jobs.map(j => j._id);
      
      const apps = await Application.find({ job: { $in: jobIds } })
        .populate('student', 'name skills education resumeUrl')
        .populate('job', 'title');
      return res.json(apps);
    }
    
    return res.status(403).json({ message: 'Unauthorized' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching applications' });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id).populate('job');
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const company = await Company.findOne({ user: req.user.id });
    if (!company || application.job.company.toString() !== company._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }

    application.status = status;
    await application.save();

    // Notify the student about the status change
    const student = await StudentProfile.findById(application.student);
    if (student) {
      await createNotification({
        userId: student.user,
        title: 'Application Update',
        message: `Your application for "${application.job.title}" has been ${status.toLowerCase()}.`,
        type: 'application',
        link: '/student/applications'
      });
    }

    res.json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating application status' });
  }
};
