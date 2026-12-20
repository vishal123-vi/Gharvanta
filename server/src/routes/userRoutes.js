import { Router } from 'express';
import {
  changePassword,
  deleteAccount,
  deleteAvatar,
  exportUserData,
  getMe,
  getSessions,
  revokeSession,
  updateProfile,
  updateSettings,
  uploadAvatar,
} from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/me', getMe);
router.put('/profile', updateProfile);
router.post('/avatar', uploadAvatar);
router.delete('/avatar', deleteAvatar);
router.put('/settings', updateSettings);
router.put('/change-password', changePassword);
router.get('/sessions', getSessions);
router.delete('/sessions/:sessionId', revokeSession);
router.get('/export', exportUserData);
router.delete('/', deleteAccount);

export default router;
