import express from 'express';
import { getSchemes, recommendSchemes, addScheme } from '../controllers/schemeController.js';

const router = express.Router();

router.get('/', getSchemes);
router.post('/recommend', recommendSchemes);
router.post('/', addScheme);

export default router;
