import mongoose from 'mongoose';
import User from './models/User.js';
import Appointment from './models/Appointment.js';
import sendEmail from './utils/sendEmail.js';
import sendSMS from './utils/sendSMS.js';
import dotenv from 'dotenv';
dotenv.config();

const testConfirmationFlow = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/rural_telemedicine');
        console.log('--- Testing SMS and Email Triggers ---');

        const message = 'Test Appointment Confirmation at 10:00 AM. This is an automated test alert.';
        
        // 1. Test SMS
        const testPhone = process.env.TWILIO_PHONE_NUMBER !== 'your_twilio_phone' ? '+919492448308' : null; // using user's phone if we have twilio set up
        if (testPhone) {
            console.log(`Attempting to send SMS to ${testPhone}...`);
            await sendSMS(testPhone, message);
        } else {
            console.log('Skipping SMS test (Credentials not fully configured or it is a placeholder)');
        }

        // 2. Test Email
        const testEmail = 'chantimerja5@gmail.com';
        console.log(`Attempting to send Email to ${testEmail}...`);
        await sendEmail({
            email: testEmail,
            subject: 'Test Confirmation - Telemedicine',
            message: message,
            html: `<p><b>${message}</b></p>`
        });

        console.log('--- Test script completed ---');
        process.exit(0);
    } catch(e) {
        console.error('Test script failed:', e.message);
        process.exit(1);
    }
}

testConfirmationFlow();
