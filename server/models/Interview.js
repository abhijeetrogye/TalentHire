const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
  scheduledDate: { type: Date, required: true },
  meetingLink: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);
