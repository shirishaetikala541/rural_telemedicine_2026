import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import sendSMS from '../utils/sendSMS.js';
import sendEmail from '../utils/sendEmail.js';
import crypto from 'crypto';

// @desc    Create a new appointment
// @route   POST /api/appointments
// @access  Private (Patient only)
export const bookAppointment = async (req, res) => {
  const { doctorId, date, timeSlot, reasonForVisit } = req.body;

  try {
    // Basic validation
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({ message: 'Doctor is currently unavailable' });
    }

    // Check if the requested slot actually exists
    const slotIndex = doctor.availableSlots.findIndex(
      (slot) => slot.date === date && slot.time === timeSlot
    );

    if (slotIndex === -1) {
      return res.status(400).json({ message: 'The selected slot is no longer available. Please choose another one.' });
    }

    // Remove the booked slot
    doctor.availableSlots.splice(slotIndex, 1);
    await doctor.save();

    // Generate unique video room ID for later (Module 4)
    const roomLink = crypto.randomUUID();

    const appointment = new Appointment({
      patient: req.user._id,
      doctor: doctorId,
      date,
      timeSlot,
      reasonForVisit,
      meetingLink: roomLink
    });

    const createdAppointment = await appointment.save();

    // Fetch patient to get their phone number
    const patient = await User.findById(req.user._id);

    // Alert in logs but no SMS yet
    if (patient) {
      console.log(`[SYS] Appointment booked by ${patient.name}, waiting for Dr. ${doctor.name} to confirm.`);
    }

    res.status(201).json(createdAppointment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error booking appointment' });
  }
};

// @desc    Get logged in user's appointments
// @route   GET /api/appointments
// @access  Private
export const getMyActionAppointments = async (req, res) => {
  try {
    let appointments;
    if (req.user.role === 'doctor') {
      appointments = await Appointment.find({ doctor: req.user._id })
        .populate('patient', 'name age gender')
        .sort({ date: 1 });
    } else {
      appointments = await Appointment.find({ patient: req.user._id })
        .populate('doctor', 'name specialization')
        .sort({ date: 1 });
    }

    res.json(appointments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching appointments' });
  }
};

// @desc    Confirm an appointment
// @route   PUT /api/appointments/:id/confirm
// @access  Private (Doctor only)
export const confirmAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name phone email')
      .populate('doctor', 'name');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Verify the logged-in user is the doctor for this appointment
    if (appointment.doctor._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized to confirm this appointment' });
    }

    appointment.status = 'Scheduled';
    const updatedAppointment = await appointment.save();

    // Send SMS Alert using Twilio (or mock if no credentials)
    if (appointment.patient) {
      const { doctor, patient, date, timeSlot, meetingLink } = updatedAppointment;
      const formattedDate = new Date(date).toLocaleDateString();
      const message = `Your appointment is coming up on ${formattedDate} at ${timeSlot}`;
      
      if (patient.phone) {
        await sendSMS(patient.phone, message);
      } else {
        console.warn(`[SMS ALERT SKIPPED] No phone number found for patient with ID ${patient._id}`);
      }

      // Send Email Confirmation
      if (patient.email) {
         const htmlContent = `
            <h2>Appointment Confirmed!</h2>
            <p>Dear ${patient.name},</p>
            <p>Your upcoming appointment with <strong>Dr. ${doctor.name}</strong> has been confirmed.</p>
            <p><strong>Date:</strong> ${formattedDate}<br/>
            <strong>Time Slot:</strong> ${timeSlot}</p>
            <p>Please be ready 5 minutes before your time slot.</p>
            <br/>
            <p>Regards,<br/>Rural Telemedicine Network</p>
         `;
         
         await sendEmail({
           email: patient.email,
           subject: 'Appointment Confirmation - Telemedicine Network',
           message: message,
           html: htmlContent
         });
      }
    }

    res.json(updatedAppointment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error confirming appointment' });
  }
};

// @desc    Delete a single appointment
// @route   DELETE /api/appointments/:id
// @access  Private
export const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Ensure only the patient or doctor involved can delete it
    if (appointment.patient.toString() !== req.user._id.toString() && appointment.doctor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized to delete this appointment' });
    }

    await appointment.deleteOne();
    res.json({ message: 'Appointment removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting appointment' });
  }
};

// @desc    Clear all appointments for the logged-in user
// @route   DELETE /api/appointments/clear/history
// @access  Private
export const clearAppointmentHistory = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'doctor') {
      query = { doctor: req.user._id };
    } else {
      query = { patient: req.user._id };
    }

    const result = await Appointment.deleteMany(query);
    res.json({ message: `Successfully cleared ${result.deletedCount} appointments` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error clearing appointments history' });
  }
};

// @desc    Get estimated queue time for a doctor
// @route   GET /api/appointments/queue-time/:doctorId
// @access  Private
export const getQueueTime = async (req, res) => {
  try {
    const doctorId = req.params.doctorId;
    
    // Count active appointments today that are not resolved
    const today = new Date();
    today.setHours(0,0,0,0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const queueCount = await Appointment.countDocuments({
      doctor: doctorId,
      date: { $gte: today, $lt: tomorrow },
      status: { $in: ['Scheduled', 'Pending'] }
    });

    // Assume 15 minutes per patient
    const estimatedWaitMinutes = queueCount * 15;
    
    res.json({ queueCount, estimatedWaitMinutes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error estimating queue time' });
  }
};

// @desc    Save prescription to an appointment
// @route   POST /api/appointments/:id/prescription
// @access  Private (Doctor only)
export const savePrescription = async (req, res) => {
  try {
    const { symptoms, diagnosis, medicines, notes } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name specialization');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Verify authorized user
    if (appointment.doctor._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized to write prescription for this appointment' });
    }

    appointment.prescription = {
      symptoms,
      diagnosis,
      medicines,
      notes,
      prescribedAt: Date.now()
    };

    // Auto-complete the appointment if it has a prescription attached
    appointment.status = 'Completed';

    const updatedAppointment = await appointment.save();

    res.json(updatedAppointment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error saving prescription' });
  }
};

// @desc    Get a specific appointment by ID
// @route   GET /api/appointments/:id
// @access  Private
export const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name age gender email phone')
      .populate('doctor', 'name specialization');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json(appointment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error parsing appointment' });
  }
};
