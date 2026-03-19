import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rural_telemedicine';

const seedAdmin = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    let admin = await User.findOne({ email: 'admin@ruralcare.com' });
    
    if (admin) {
      console.log('Admin already exists. Resetting password...');
      admin.password = 'password';
      await admin.save();
      console.log('Admin password reset to "password".');
    } else {
      console.log('Creating new admin...');
      await User.create({
        name: 'System Admin',
        email: 'admin@ruralcare.com',
        phone: '0000000000',
        password: 'password',
        role: 'admin',
        isAvailable: true
      });
      console.log('Admin created successfully.');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
