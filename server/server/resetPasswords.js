import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rural_telemedicine';

const resetPasswords = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to DB');

    const users = await User.find({});
    console.log(`Found ${users.length} users. Resetting passwords to 'password123'...`);

    for (let user of users) {
      // We need to bypass the pre-save hook that's now fixed, or just use it.
      // Since it's fixed, we can just assign the raw password and save
      user.password = 'password123';
      await user.save();
      console.log(`Reset password for ${user.email}`);
    }

    console.log('Done reseting passwords.');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

resetPasswords();
