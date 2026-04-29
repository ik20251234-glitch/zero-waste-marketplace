import express from 'express';
import { body } from 'express-validator';
import {
  claimFood,
  completeFood,
  createFood,
  deleteFood,
  getAllFood,
  getFoodById,
  updateFood
} from '../controllers/foodController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const foodValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be greater than 0'),
  body('foodType').isIn(['Veg', 'Non-Veg']).withMessage('Food type must be Veg or Non-Veg'),
  body('preparationTime').isISO8601().withMessage('Preparation time is required'),
  body('pickupLocation').trim().notEmpty().withMessage('Pickup location is required'),
  body('contactNumber').trim().notEmpty().withMessage('Contact number is required')
];

router.get('/all', protect, getAllFood);
router.get('/:id', protect, getFoodById);
router.post('/create', protect, requireRole('donor'), foodValidation, validate, createFood);
router.put('/:id/update', protect, requireRole('donor', 'admin'), updateFood);
router.delete('/:id/delete', protect, requireRole('donor', 'admin'), deleteFood);
router.put('/:id/claim', protect, requireRole('ngo'), claimFood);
router.put('/:id/complete', protect, requireRole('donor', 'ngo', 'admin'), completeFood);

export default router;
