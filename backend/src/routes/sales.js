import express from 'express';
import {
  getAllSales,
  getSale,
  createSale,
  getDailySummary,
} from '../controllers/salesController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/', getAllSales);
router.get('/:id', getSale);
router.post('/', createSale);

export default router;
