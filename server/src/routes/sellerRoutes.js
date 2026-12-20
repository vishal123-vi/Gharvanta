import { Router } from 'express';
import {
  createSellerProduct,
  getSellerDashboard,
  listSellerOrders,
  listSellerProducts,
  updateSellerOrderStatus,
  updateSellerProduct,
} from '../controllers/sellerController.js';
import { protect, requireRoles } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect, requireRoles('seller', 'restaurant', 'admin'));
router.get('/dashboard', getSellerDashboard);
router.get('/products', listSellerProducts);
router.post('/products', createSellerProduct);
router.put('/products/:id', updateSellerProduct);
router.get('/orders', listSellerOrders);
router.patch('/orders/:id/status', updateSellerOrderStatus);

export default router;
