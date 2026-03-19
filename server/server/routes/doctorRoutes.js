import express from 'express';
import { getDoctorProfile, updateDoctorProfile, getAvailableDoctors, addSlot, removeSlot, getDoctorSlots } from '../controllers/doctorController.js';
import { protect, doctor } from '../middleware/authMiddleware.js';

const router = express.Router();

// Routes for doctor to manage their own profile
router.route('/profile')
  .get(protect, doctor, getDoctorProfile)
  .put(protect, doctor, updateDoctorProfile);

// Routes for managing slots
router.route('/slots')
  .post(protect, doctor, addSlot);

router.route('/slots/:slotId')
  .delete(protect, doctor, removeSlot);

// Route for patients to get list of doctors
router.route('/').get(protect, getAvailableDoctors);

// Route to get a specific doctor's slots
router.route('/:id/slots').get(protect, getDoctorSlots);

export default router;
