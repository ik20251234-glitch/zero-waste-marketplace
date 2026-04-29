import express from 'express';
import { history, stats } from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', protect, stats);
router.get('/history', protect, history);

export default router;
