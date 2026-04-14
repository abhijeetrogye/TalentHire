const JobPost = require('../models/JobPost');
const Company = require('../models/Company');

exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await JobPost.find().populate('company', 'name location');
    res.json(jobs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching jobs' });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id).populate('company', 'name location description');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching job details' });
  }
};

exports.createJob = async (req, res) => {
  try {
    const { title, description, requirements, status, location, salary, type } = req.body;
    const company = await Company.findOne({ user: req.user.id });
    
    if (!company) {
      return res.status(403).json({ message: 'Company profile required to post a job' });
    }

    const newJob = new JobPost({
      company: company._id,
      title,
      description,
      requirements,
      location,
      salary,
      type,
      status
    });

    await newJob.save();
    res.status(201).json(newJob);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating job post' });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const { title, description, requirements, status, location, salary, type } = req.body;
    let job = await JobPost.findById(req.params.id).populate('company');
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    // Authorization check
    if (job.company.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    job.title = title || job.title;
    job.description = description || job.description;
    job.requirements = requirements || job.requirements;
    job.status = status || job.status;
    if (location !== undefined) job.location = location;
    if (salary !== undefined) job.salary = salary;
    if (type !== undefined) job.type = type;

    await job.save();
    res.json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating job post' });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id).populate('company');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    // Authorization check
    if (job.company.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await job.remove();
    res.json({ message: 'Job deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting job post' });
  }
};
