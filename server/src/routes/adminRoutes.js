import express from 'express';
import { adminListings, removeListing, users } from '../controllers/adminController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, requireRole('admin'));
router.get('/users', users);
router.get('/listings', adminListings);
router.delete('/listings/:id', removeListing);

export default router;
