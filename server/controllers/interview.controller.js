const Interview = require('../models/Interview');
const Application = require('../models/Application');
const Company = require('../models/Company');

exports.scheduleInterview = async (req, res) => {
  try {
    const { applicationId, scheduledDate, meetingLink } = req.body;
    
    const application = await Application.findById(applicationId).populate('job');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const company = await Company.findOne({ user: req.user.id });
    if (!company || application.job.company.toString() !== company._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to schedule for this application' });
    }

    const interview = new Interview({
      application: applicationId,
      scheduledDate,
      meetingLink
    });

    await interview.save();
    
    // Auto update app status to interviewing
    if (application.status === 'pending' || application.status === 'reviewing') {
        application.status = 'interviewing';
        await application.save();
    }

    res.status(201).json(interview);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error scheduling interview' });
  }
};

exports.getInterviews = async (req, res) => {
  try {
    // Return interviews based on the role
    // For simplicity, we just lookup all interviews populated with app info, 
    // and filter them. In a real scenario we'd query exactly what's needed.
    const interviews = await Interview.find()
        .populate({
            path: 'application',
            populate: [
                { path: 'student', select: 'name' },
                { path: 'job', select: 'title company', populate: { path: 'company', select: 'name' } }
            ]
        });
        
    // Filter out in memory to save time, given simple mock
    let filtered = [];
    if (req.user.role === 'student') {
       const studentProfile = await require('../models/StudentProfile').findOne({user: req.user.id});
       if(studentProfile) {
           filtered = interviews.filter(i => i.application && i.application.student && i.application.student._id.toString() === studentProfile._id.toString());
       }
    } else if (req.user.role === 'company') {
       const companyProfile = await require('../models/Company').findOne({user: req.user.id});
       if(companyProfile) {
           filtered = interviews.filter(i => i.application && i.application.job && i.application.job.company._id.toString() === companyProfile._id.toString());
       }
    } else {
       filtered = interviews;
    }
    
    res.json(filtered);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching interviews' });
  }
};
