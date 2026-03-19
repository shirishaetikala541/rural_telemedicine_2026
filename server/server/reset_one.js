import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

const resetOne = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/rural_telemedicine');
        const u = await User.findOne({ phone: '9492448308' });
        if(u) {
            u.password = '12345678';
            await u.save();
            console.log('Reset password for', u.name, 'to 12345678');
        } else {
            console.log('User not found');
        }
        process.exit(0);
    } catch(e) {
        console.error(e);
        process.exit(1);
    }
}
resetOne();
