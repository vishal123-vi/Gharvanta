import { Router } from 'express';
import {
  acceptDeliveryOrder,
  getRiderDashboard,
  listAvailablePickups,
  listMyDeliveries,
  updateDeliveryStatus,
} from '../controllers/riderController.js';
import { protect, requireRoles } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect, requireRoles('delivery', 'admin'));
router.get('/dashboard', getRiderDashboard);
router.get('/available', listAvailablePickups);
router.get('/deliveries', listMyDeliveries);
router.post('/orders/:id/accept', acceptDeliveryOrder);
router.patch('/orders/:id/status', updateDeliveryStatus);

export default router;
