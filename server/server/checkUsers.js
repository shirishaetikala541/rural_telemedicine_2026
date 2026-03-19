import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

const checkUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/rural_telemedicine');
    const users = await User.find({}, 'name email phone role');
    console.log('--- ALL USERS IN DB ---');
    console.log(users);
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

checkUsers();
