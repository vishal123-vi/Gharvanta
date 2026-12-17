import { Router } from 'express';
import {
  cancelOrder,
  createOrder,
  getMyOrders,
  initiateUpiPayment,
  trackOrder,
  verifyUpiPayment,
} from '../controllers/orderController.js';
import { optionalAuth, protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/', optionalAuth, createOrder);
router.get('/my', protect, getMyOrders);
router.get('/track/:orderNumber', optionalAuth, trackOrder);
router.patch('/:id/cancel', protect, cancelOrder);

// Phase 2 UPI placeholders
router.post('/:id/upi/initiate', protect, initiateUpiPayment);
router.post('/:id/upi/verify', protect, verifyUpiPayment);

export default router;
