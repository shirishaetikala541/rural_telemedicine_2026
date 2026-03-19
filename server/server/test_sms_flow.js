import axios from 'axios';
import mongoose from 'mongoose';

const API_URL = 'http://localhost:5000/api';

async function testFlow() {
  console.log('--- Starting Twilio WhatsApp End-to-End Test ---');

  // 1. Register a Patient
  const patientData = {
    name: 'Test Patient SMS',
    email: `patient_${Date.now()}@sms.com`,
    password: 'password123',
    role: 'patient',
    phone: '+18788794655', // Verified Twilio number
    age: 30,
    gender: 'Male',
    address: '123 Test St'
  };

  try {
    console.log('Registering Patient...');
    const patientRes = await axios.post(`${API_URL}/auth/register`, patientData);
    const patientToken = patientRes.data.token;
    console.log(`✅ Patient registered with ID: ${patientRes.data._id}`);

    // 2. Register/Login a Doctor
    // We'll just register a new one to be safe
    const doctorData = {
      name: 'Dr. SMS Tester',
      email: `doctor_${Date.now()}@sms.com`,
      password: 'password123',
      role: 'doctor',
      specialization: 'Testing',
      experience: 5
    };

    console.log('Registering Doctor...');
    const doctorRes = await axios.post(`${API_URL}/auth/register`, doctorData);
    const doctorToken = doctorRes.data.token;
    console.log(`✅ Doctor registered with ID: ${doctorRes.data._id}`);

    // 3. Book an Appointment
    console.log('Booking Appointment...');
    const appointmentData = {
      doctorId: doctorRes.data._id,
      date: '2026-12-01',
      timeSlot: '10:00 AM - 11:00 AM',
      reasonForVisit: 'Testing SMS Integration'
    };

    const bookRes = await axios.post(`${API_URL}/appointments`, appointmentData, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    const appointmentId = bookRes.data._id;
    console.log(`✅ Appointment booked with ID: ${appointmentId}`);

    // 4. Confirm the Appointment (Triggers SMS)
    console.log('Doctor is confirming the appointment...');
    const confirmRes = await axios.put(`${API_URL}/appointments/${appointmentId}/confirm`, {}, {
      headers: { Authorization: `Bearer ${doctorToken}` }
    });
    console.log(`✅ Appointment confirmed. Status: ${confirmRes.data.status}`);
    console.log('--- Test script completed! Check the server console logs for the Twilio output. ---');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testFlow();
