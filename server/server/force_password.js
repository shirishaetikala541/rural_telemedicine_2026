import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const forcePass = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/rural_telemedicine');
        const user = await User.findOne({ phone: '9492448308' }).select('+password');
        
        if (user) {
            // Hash the password manually
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('12345678', salt);
            
            // Bypass the Mongoose save hook so it doesn't double-hash
            await User.updateOne(
                { _id: user._id }, 
                { $set: { password: hashedPassword } }
            );

            console.log("Successfully force updated password to '12345678'");
        }
        
        process.exit(0);
    } catch(e) {
        console.error(e);
        process.exit(1);
    }
}
forcePass();
