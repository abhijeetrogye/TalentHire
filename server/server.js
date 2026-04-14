const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/talent_hire')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/students', require('./routes/students.routes'));
app.use('/api/companies', require('./routes/companies.routes'));
app.use('/api/jobs', require('./routes/jobs.routes'));
app.use('/api/applications', require('./routes/applications.routes'));
app.use('/api/interviews', require('./routes/interviews.routes'));
app.use('/api/matching', require('./routes/matching.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/bookmarks', require('./routes/bookmarks.routes'));
app.use('/api/activity', require('./routes/activity.routes'));

// Public stats for landing page (no auth needed)
const User = require('./models/User');
const JobPost = require('./models/JobPost');
const Application = require('./models/Application');
app.get('/api/public/stats', async (req, res) => {
  try {
    const [students, companies, jobs, placements] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'company' }),
      JobPost.countDocuments({ status: 'Open' }),
      Application.countDocuments({ status: 'accepted' })
    ]);
    res.json({ totalStudents: students, totalCompanies: companies, totalJobs: jobs, totalPlacements: placements });
  } catch {
    res.json({ totalStudents: 0, totalCompanies: 0, totalJobs: 0, totalPlacements: 0 });
  }
});

app.get('/', (req, res) => res.send('TalentHire API Running'));

// Create HTTP server & attach Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Track online users: Map<userId, socketId>
const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);

  // User joins with their userId
  socket.on('join', (userId) => {
    onlineUsers.set(userId, socket.id);
    console.log(`User ${userId} is online`);
  });

  // Handle sending a message in real-time
  socket.on('send_message', (data) => {
    const { recipientId, message } = data;
    const recipientSocket = onlineUsers.get(recipientId);
    if (recipientSocket) {
      io.to(recipientSocket).emit('receive_message', message);
    }
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    const recipientSocket = onlineUsers.get(data.recipientId);
    if (recipientSocket) {
      io.to(recipientSocket).emit('user_typing', { senderId: data.senderId });
    }
  });

  socket.on('stop_typing', (data) => {
    const recipientSocket = onlineUsers.get(data.recipientId);
    if (recipientSocket) {
      io.to(recipientSocket).emit('user_stop_typing', { senderId: data.senderId });
    }
  });

  socket.on('disconnect', () => {
    // Remove user from online map
    for (const [userId, sid] of onlineUsers.entries()) {
      if (sid === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
    console.log('Socket disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server started on port ${PORT}`));
