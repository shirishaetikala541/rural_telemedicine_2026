import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

async function testLogin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = 'miaturner@example.com';
    const password = 'password';

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      console.log('User not found');
      process.exit();
    }

    console.log(`Found user: ${user.name}`);
    console.log(`Stored Hash: ${user.password}`);
    
    // Test native compare
    const isMatch = await bcrypt.compare(password, user.password);
    console.log(`Native Bcrypt Match: ${isMatch}`);

    // Test Schema Method
    const isSchemaMatch = await user.matchPassword(password);
    console.log(`Schema Method Match: ${isSchemaMatch}`);

    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

testLogin();
