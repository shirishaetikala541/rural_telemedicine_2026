import express from 'express';
import { bookAppointment, getMyActionAppointments, confirmAppointment, deleteAppointment, clearAppointmentHistory, getQueueTime, savePrescription, getAppointmentById } from '../controllers/appointmentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, bookAppointment)
  .get(protect, getMyActionAppointments);

router.route('/clear/history')
  .delete(protect, clearAppointmentHistory);

router.route('/:id/confirm')
  .put(protect, confirmAppointment);

router.route('/:id')
  .get(protect, getAppointmentById)
  .delete(protect, deleteAppointment);

router.route('/:id/prescription')
  .post(protect, savePrescription);

router.route('/queue-time/:doctorId')
  .get(protect, getQueueTime);

export default router;
