import express from 'express';
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/usersController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All user routes require admin role
router.use(authenticate, authorize('admin'));

router.get('/', getAllUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
