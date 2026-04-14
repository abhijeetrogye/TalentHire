const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: false }, // Can be empty if just a location/audio
  read: { type: Boolean, default: false },
  msgType: { type: String, enum: ['text', 'image', 'audio', 'location'], default: 'text' },
  mediaUrl: { type: String, default: null },
  location: { 
    lat: { type: Number },
    lng: { type: Number }
  }
}, { timestamps: true });

// Index for efficient conversation queries
messageSchema.index({ sender: 1, recipient: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
