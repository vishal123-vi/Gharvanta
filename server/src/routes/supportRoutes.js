import { Router } from 'express';
import { createSupportTicket, listMyTickets } from '../controllers/supportController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/tickets', listMyTickets);
router.post('/ticket', createSupportTicket);

export default router;
