import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rural_telemedicine';

const testFetch = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    const doctors = await User.find({ role: 'doctor', isAvailable: true }).select('-password');
    console.log("Total doctors found: ", doctors.length);
    if(doctors.length > 0) {
      console.log("Sample doctor:", doctors[0].name, "-", doctors[0].specialization);
    } else {
        console.log("NO DOCTORS FOUND!");
    }
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
testFetch();
