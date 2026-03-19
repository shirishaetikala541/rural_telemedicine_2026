import express from 'express';
import { createSOS, getSOSAlerts, resolveSOS } from '../controllers/sosController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createSOS);
router.get('/', protect, admin, getSOSAlerts);
router.put('/:id/resolve', protect, admin, resolveSOS);

export default router;
