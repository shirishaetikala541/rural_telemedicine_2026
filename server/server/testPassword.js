import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
dotenv.config();

const testPassword = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/rural_telemedicine');
        const user = await User.findOne({ phone: '9492448308' }).select('+password');
        
        if (!user) {
            console.log("USER NOT FOUND");
            process.exit(1);
        }

        console.log("USER FOUND:", user.name);
        console.log("STORED HASH:", user.password);

        const pw1 = '12345678';
        const pw2 = 'password123';
        const pw3 = 'password';

        console.log(`Match for '${pw1}':`, await bcrypt.compare(pw1, user.password));
        console.log(`Match for '${pw2}':`, await bcrypt.compare(pw2, user.password));
        console.log(`Match for '${pw3}':`, await bcrypt.compare(pw3, user.password));
        
        process.exit(0);
    } catch(e) {
        console.error(e);
        process.exit(1);
    }
}
testPassword();
