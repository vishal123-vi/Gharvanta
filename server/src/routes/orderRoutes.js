import { Router } from 'express';
import {
  cancelOrder,
  createOrder,
  getMyOrders,
  getOrderById,
  initiateUpiPayment,
  requestOrderReturn,
  reviewOrder,
  trackOrder,
  verifyUpiPayment,
} from '../controllers/orderController.js';
import { optionalAuth, protect } from '../middlewares/authMiddleware.js';
import { orderTrackingRateLimiter } from '../middlewares/rateLimitMiddleware.js';

const router = Router();

router.post('/', optionalAuth, createOrder);
router.get('/', protect, getMyOrders);
router.get('/my', protect, getMyOrders);
router.get('/track/:orderNumber', orderTrackingRateLimiter, optionalAuth, trackOrder);
router.get('/:id', protect, getOrderById);
router.patch('/:id/cancel', protect, cancelOrder);
router.put('/:id/cancel', protect, cancelOrder);
router.post('/:id/return', protect, requestOrderReturn);
router.post('/:id/review', protect, reviewOrder);

// Phase 2 UPI placeholders
router.post('/:id/upi/initiate', protect, initiateUpiPayment);
router.post('/:id/upi/verify', protect, verifyUpiPayment);

export default router;
