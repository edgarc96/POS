import express from 'express';
import {
  getAllSettings,
  getSetting,
  updateSetting,
  updateMultipleSettings,
} from '../controllers/settingsController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Anyone can view settings
router.get('/', getAllSettings);
router.get('/:key', getSetting);

// Only admins can modify settings
router.put('/:key', authorize('admin'), updateSetting);
router.put('/', authorize('admin'), updateMultipleSettings);

export default router;
