import { Router } from 'express';
import {
  createAddress,
  deleteAddressById,
  listAddresses,
  updateAddress,
} from '../controllers/addressController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/', listAddresses);
router.post('/', createAddress);
router.put('/:id', updateAddress);
router.delete('/:id', deleteAddressById);

export default router;
