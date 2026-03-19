import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server } from 'socket.io';

import authRoutes from './routes/authRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import recordRoutes from './routes/recordRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import medicineRoutes from './routes/medicineRoutes.js';
import sosRoutes from './routes/sosRoutes.js';
import reminderRoutes from './routes/reminderRoutes.js';
import schemeRoutes from './routes/schemeRoutes.js';
import path from 'path';
import { startCronJobs } from './utils/cronJobs.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // We will restrict this in production
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Basic Route
app.get('/', (req, res) => {
  res.send('Rural Telemedicine API is running...');
});

// Authentication Routes
app.use('/api/auth', authRoutes);

// Doctor Routes
app.use('/api/doctors', doctorRoutes);

// Appointment Routes
app.use('/api/appointments', appointmentRoutes);

// Record Routes
app.use('/api/records', recordRoutes);

// Admin Routes
app.use('/api/admin', adminRoutes);

// AI Symptom Checker Route (Module 7)
app.use('/api/ai', aiRoutes);

// New Feature Routes
app.use('/api/medicines', medicineRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/schemes', schemeRoutes);

// Make uploads folder static
const __dirname = path.resolve();
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

// Socket.io for Real-time Consultation (Module 4)
io.on('connection', (socket) => {
  console.log('User connected to WebRTC signaling:', socket.id);
  
  socket.on('join-room', (roomId, userId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room: ${roomId}`);
    
    // Tell others in the room that a new user connected
    socket.to(roomId).emit('user-connected', userId);

    // Relay WebRTC signals
    socket.on('offer', (payload) => {
      socket.to(roomId).emit('offer', payload);
    });

    socket.on('answer', (payload) => {
      socket.to(roomId).emit('answer', payload);
    });

    socket.on('ice-candidate', (payload) => {
      socket.to(roomId).emit('ice-candidate', payload);
    });
    
    // Chat messages during video call
    socket.on('send-message', (message) => {
      socket.to(roomId).emit('receive-message', message);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      socket.to(roomId).emit('user-disconnected', userId);
    });
  });
});

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rural_telemedicine';

// Start Scheduled Background Jobs
startCronJobs();

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB successfully');
    
    // Auto-seed admin user to ensure seamless overall access
    try {
      const User = mongoose.model('User');
      const adminExists = await User.findOne({ role: 'admin' });
      if (!adminExists) {
        await User.create({
          name: 'System Admin',
          email: 'admin@ruralcare.com',
          password: 'password', // Standardized password
          role: 'admin',
          isAvailable: true
        });
        console.log('Admin user auto-seeded: admin@ruralcare.com / password');
      }
    } catch (err) {
      console.error('Failed to auto-seed admin user:', err.message);
    }

    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Error connecting to MongoDB:', error.message);
  });
