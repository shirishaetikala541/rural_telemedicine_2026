import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

const debugQuery = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/rural_telemedicine');
        const email = '9492448308';
        console.log(`[AUTH LOGIN ATTEMPT] Email/Phone provided: "${email}" (type: ${typeof email})`);
        const searchEmail = email ? email.toString().trim() : '';
        
        const q = { 
            $or: [
              { email: searchEmail.toLowerCase() },
              { phone: searchEmail }
            ]
        };
        console.log("QUERY:", JSON.stringify(q));

        const user = await User.findOne(q).select('+password');
        console.log(`[AUTH LOGIN] Found user in DB?`, user ? user.name : 'NO');
        process.exit(0);
    } catch(e) {
        console.error(e);
        process.exit(1);
    }
}
debugQuery();
