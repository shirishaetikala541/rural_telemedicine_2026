import express from 'express';
import { getReminders, addReminder, deleteReminder } from '../controllers/reminderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getReminders);
router.post('/', protect, addReminder);
router.delete('/:id', protect, deleteReminder);

export default router;
