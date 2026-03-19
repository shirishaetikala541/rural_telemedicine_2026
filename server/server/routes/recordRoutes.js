import express from 'express';
import { upload, uploadRecord, getMyRecords } from '../controllers/recordController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, upload.single('document'), uploadRecord)
  .get(protect, getMyRecords);

export default router;
