const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  industry: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String },
  website: { type: String, default: '' },
  linkedin: { type: String, default: '' },
  logoUrl: { type: String, default: '' },
  employeeCount: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Company', companySchema);
