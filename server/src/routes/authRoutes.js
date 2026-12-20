import { Router } from 'express';
import {
  addAddress,
  changePassword,
  deleteAddress,
  forgotPassword,
  getGoogleAuthConfig,
  getMe,
  googleLogin,
  login,
  register,
  updateProfile,
} from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/google/config', getGoogleAuthConfig);
router.post('/google', googleLogin);
router.post('/forgot-password', forgotPassword);
router.get('/me', protect, getMe);
router.put('/me', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.post('/me/addresses', protect, addAddress);
router.delete('/me/addresses/:addressId', protect, deleteAddress);

export default router;
