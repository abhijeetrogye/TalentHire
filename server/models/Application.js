const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'JobPost', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentProfile', required: true },
  status: { type: String, enum: ['pending', 'interviewing', 'accepted', 'rejected'], default: 'pending' },
  aiMatchScore: { type: Number, default: null } // Match % against job
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
