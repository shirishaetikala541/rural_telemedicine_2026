import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function getDoctors() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Find all users with the role of doctor
    const doctors = await User.find({ role: 'doctor' });
    console.log(`\n--- DOCTOR ACCOUNTS (${doctors.length} found) ---`);
    console.log(`Note: Passwords in the database are encrypted for security.`);
    console.log(`Resetting all doctor passwords to "password" so you can test easily...\n`);

    for (let doc of doctors) {
      // Update password (Mongoose pre-save hook in User.js will hash this automatically)
      doc.password = 'password';
      await doc.save();
      
      console.log(`Name: Dr. ${doc.name}`);
      console.log(`Email: ${doc.email}`);
      console.log(`Password: password`);
      console.log(`Specialization: ${doc.specialization}`);
      console.log(`-----------------------------------`);
    }
    
    console.log('\n✅ All doctor passwords have been reset to "password" for testing purposes.');
    process.exit(0);
  } catch (error) {
    console.error('Error fetching doctors:', error);
    process.exit(1);
  }
}

getDoctors();
