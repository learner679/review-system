import { Request, Response } from 'express';
import * as reviewModel from '../models/reviewModel.js';

export const getReviews = async (req: Request, res: Response) => {
  try {
    const { merchantId, userId } = req.query; 
    const { page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    // If accessed via /api/merchants/:merchantId/reviews, merchantId is in params
    const mId = (req.params.merchantId) || (merchantId as string);

    let reviews;
    if (mId) {
      reviews = await reviewModel.getReviewsByMerchantId(mId, Number(limit), offset);
    } else if (userId) {
      reviews = await reviewModel.getReviewsByUserId(userId as string, Number(limit), offset);
    } else {
      // Return error or all reviews (usually not desired for this app)
      return res.status(400).json({ success: false, message: 'Merchant ID or User ID is required' });
    }

    res.json({ success: true, data: reviews });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createReview = async (req: Request, res: Response) => {
  try {
    const { merchantId, rating, content, images } = req.body;
    const userId = (req as any).user.id;

    if (!merchantId || !rating || !content) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    if (content.length > 200) {
      return res.status(400).json({ success: false, message: 'Content too long (max 200 chars)' });
    }

    const review = await reviewModel.createReview({
      user_id: userId,
      merchant_id: merchantId,
      rating,
      content,
      images: images ? JSON.stringify(images) : undefined
    });

    res.status(201).json({ success: true, data: review });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
