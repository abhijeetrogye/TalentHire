const Company = require('../models/Company');

exports.getProfile = async (req, res) => {
  try {
    let company = await Company.findOne({ user: req.user.id }).populate('user', 'email role');
    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }
    res.json(company);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching company profile' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, industry, location, description, website, linkedin, logoUrl, employeeCount } = req.body;
    let company = await Company.findOne({ user: req.user.id });
    
    if (company) {
      company.name = name || company.name;
      company.industry = industry || company.industry;
      company.location = location || company.location;
      company.description = description !== undefined ? description : company.description;
      if (website !== undefined) company.website = website;
      if (linkedin !== undefined) company.linkedin = linkedin;
      if (logoUrl !== undefined) company.logoUrl = logoUrl;
      if (employeeCount !== undefined) company.employeeCount = employeeCount;
      await company.save();
    } else {
      company = new Company({
        user: req.user.id,
        name,
        industry,
        location,
        description,
        website,
        linkedin,
        logoUrl,
        employeeCount
      });
      await company.save();
    }
    
    res.json(company);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating company profile' });
  }
};

exports.getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.json(company);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching company details' });
  }
};
