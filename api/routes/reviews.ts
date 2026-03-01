import express from 'express';
import * as reviewController from '../controllers/reviewController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authenticate, reviewController.createReview);
// Get reviews can also be accessed via /api/reviews?merchantId=...
router.get('/', reviewController.getReviews);

export default router;
