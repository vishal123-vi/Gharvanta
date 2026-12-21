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
import { authRateLimiter } from '../middlewares/rateLimitMiddleware.js';

const router = Router();

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.get('/google/config', getGoogleAuthConfig);
router.post('/google', authRateLimiter, googleLogin);
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.get('/me', protect, getMe);
router.put('/me', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.post('/me/addresses', protect, addAddress);
router.delete('/me/addresses/:addressId', protect, deleteAddress);

export default router;
