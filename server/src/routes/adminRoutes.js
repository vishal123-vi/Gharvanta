import { Router } from 'express';
import {
  getDashboardStats,
  listAllOrders,
  updateOrderStatus,
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect, requireAdmin);
router.get('/dashboard', getDashboardStats);
router.get('/orders', listAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);

export default router;
