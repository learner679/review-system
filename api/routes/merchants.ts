import express from 'express';
import * as merchantController from '../controllers/merchantController.js';
import * as reviewController from '../controllers/reviewController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', merchantController.getMerchants);
router.get('/:id', merchantController.getMerchantById);
router.post('/', authenticate, merchantController.createMerchant);

// Nested reviews route: /api/merchants/:merchantId/reviews
router.get('/:merchantId/reviews', reviewController.getReviews);

export default router;
