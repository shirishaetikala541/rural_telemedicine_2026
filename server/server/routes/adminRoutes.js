import express from 'express';
import { getUsers, deleteUser, getSystemStats, getAllAppointments } from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/users').get(protect, admin, getUsers);
router.route('/user/:id').delete(protect, admin, deleteUser);
router.route('/stats').get(protect, admin, getSystemStats);
router.route('/appointments').get(protect, admin, getAllAppointments);

export default router;
