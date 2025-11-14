import express from 'express';
import {
  getInventoryAdjustments,
  createInventoryAdjustment,
  getLowStockProducts,
} from '../controllers/inventoryController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/adjustments', getInventoryAdjustments);
router.get('/low-stock', getLowStockProducts);

// Only admins can create inventory adjustments
router.post('/adjustments', authorize('admin'), createInventoryAdjustment);

export default router;
