import express from 'express';
import { getDailySummary } from '../controllers/salesController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/daily-summary', getDailySummary);

export default router;
