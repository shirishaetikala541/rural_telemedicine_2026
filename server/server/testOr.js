import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

const test = async () => {
    await mongoose.connect('mongodb://localhost:27017/rural_telemedicine');
    const emailStr = '9492448308';
    try {
        const user = await User.findOne({ 
            $or: [
              { email: emailStr.toLowerCase() },
              { phone: emailStr }
            ]
        });
        console.log('Query result:', user ? 'User Found: ' + user.name : 'Not Found');
    } catch (e) {
        console.log('ERROR:', e.message);
    }
    process.exit(0);
}
test();
