const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  education: [{
    degree: String,
    institution: String,
    year: Number,
    cgpa: Number
  }],
  skills: [String],
  resumeUrl: { type: String }, // Path to the uploaded PDF
  predictedPlacementScore: { type: Number, default: null } // AI score
}, { timestamps: true });

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
