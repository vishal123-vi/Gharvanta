import { Router } from 'express';
import {
  getCart,
  mergeCart,
  removeCartItem,
  upsertCartItem,
} from '../controllers/cartController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/', getCart);
router.post('/items', upsertCartItem);
router.delete('/items/:itemId', removeCartItem);
router.post('/merge', mergeCart);

export default router;
