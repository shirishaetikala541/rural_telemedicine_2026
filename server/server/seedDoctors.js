import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rural_telemedicine';

const doctorsData = [
  { name: 'Alice Smith', specialization: 'General Physician', experience: 10 },
  { name: 'Bob Johnson', specialization: 'Pediatrician', experience: 8 },
  { name: 'Clara Lee', specialization: 'Gynecologist', experience: 15 },
  { name: 'David Brown', specialization: 'Obstetrician', experience: 12 },
  { name: 'Eva Green', specialization: 'Dermatologist', experience: 5 },
  { name: 'Frank White', specialization: 'Orthopedic Doctor', experience: 20 },
  { name: 'Grace Hall', specialization: 'Cardiologist', experience: 18 },
  { name: 'Henry Adams', specialization: 'Neurologist', experience: 14 },
  { name: 'Isbella Clark', specialization: 'Neurosurgeon', experience: 22 },
  { name: 'Jack Lewis', specialization: 'Psychiatrist', experience: 9 },
  { name: 'Karen Wright', specialization: 'Ophthalmologist', experience: 11 },
  { name: 'Liam Scott', specialization: 'ENT Specialist', experience: 7 },
  { name: 'Mia Turner', specialization: 'Dentist', experience: 13 },
  { name: 'Noah Baker', specialization: 'Pulmonologist', experience: 16 },
  { name: 'Olivia Perez', specialization: 'Gastroenterologist', experience: 19 },
  { name: 'Paul Roberts', specialization: 'Nephrologist', experience: 21 },
  { name: 'Quinn Evans', specialization: 'Urologist', experience: 8 },
  { name: 'Rachel Torres', specialization: 'Endocrinologist', experience: 10 },
  { name: 'Sam Murphy', specialization: 'Oncologist', experience: 25 },
  { name: 'Tina Cooper', specialization: 'Radiologist', experience: 6 },
];

const seedDoctors = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Create doctors
    for (const doc of doctorsData) {
      // Check if user already exists to avoid duplicates if run multiple times
      const email = `${doc.name.toLowerCase().replace(' ', '')}@example.com`;
      const exists = await User.findOne({ email });
      if(!exists){
        const user = new User({
            name: doc.name,
            email: email,
            password: 'password123', // Default simple password
            role: 'doctor',
            specialization: doc.specialization,
            experience: doc.experience,
            isAvailable: true
        });
        await user.save();
        console.log(`Created doctor: ${doc.name} (${doc.specialization})`);
      } else {
        console.log(`Doctor ${doc.name} already exists.`);
      }
    }

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedDoctors();
