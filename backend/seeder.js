require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB connected');

    const adminEmail = 'admin@kimai.local';
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log('⚠️ Admin user already exists. Email: admin@kimai.local, Password: admin123');
      process.exit();
    }

    // Create admin user
    await User.create({
      name: 'System Admin',
      email: adminEmail,
      password: 'admin123', // will be hashed by pre-save hook
      role: 'admin',
      active: true
    });

    console.log('🎉 Admin user created successfully!');
    console.log('👉 Email: admin@kimai.local');
    console.log('👉 Password: admin123');
    
    process.exit();
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
