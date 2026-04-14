const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    require('dotenv').config();
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/talent_hire');
    
    let admin = await User.findOne({ email: 'admin@talent.com' });
    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      
      admin = new User({
        email: 'admin@talent.com',
        password: hashedPassword,
        role: 'admin'
      });
      
      await admin.save();
      console.log('Admin user seeded successfully.');
    } else {
      console.log('Admin user already exists.');
    }
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
};

seedAdmin();
