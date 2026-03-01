import { db } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import * as merchantModel from './merchantModel.js';
import { ResultSet } from '@libsql/client';

export interface Review {
  id: string;
  user_id: string;
  merchant_id: string;
  rating: number;
  content: string;
  images?: string; // JSON string
  created_at: string;
  updated_at: string;
}

export const createReview = async (review: Omit<Review, 'id' | 'created_at' | 'updated_at'>): Promise<Review> => {
  const id = uuidv4();
  await db.execute({
    sql: `
      INSERT INTO reviews (id, user_id, merchant_id, rating, content, images)
      VALUES (:id, :user_id, :merchant_id, :rating, :content, :images)
    `,
    args: { ...review, id } as any
  });
  
  // Update merchant rating
  await updateMerchantStats(review.merchant_id);
  
  return (await getReviewById(id))!;
};

export const getReviewById = async (id: string): Promise<Review | undefined> => {
  const result = await db.execute({
    sql: 'SELECT * FROM reviews WHERE id = ?',
    args: [id]
  });
  return result.rows[0] as unknown as Review | undefined;
};

export const getReviewsByMerchantId = async (merchantId: string, limit: number = 10, offset: number = 0): Promise<any[]> => {
  const result = await db.execute({
    sql: `
      SELECT r.*, u.username, u.avatar 
      FROM reviews r 
      JOIN users u ON r.user_id = u.id 
      WHERE r.merchant_id = ? 
      ORDER BY r.created_at DESC 
      LIMIT ? OFFSET ?
    `,
    args: [merchantId, limit, offset]
  });
  return result.rows;
};

export const getReviewsByUserId = async (userId: string, limit: number = 10, offset: number = 0): Promise<any[]> => {
  const result = await db.execute({
    sql: `
      SELECT r.*, m.name as merchant_name, m.images as merchant_images
      FROM reviews r 
      JOIN merchants m ON r.merchant_id = m.id
      WHERE r.user_id = ? 
      ORDER BY r.created_at DESC 
      LIMIT ? OFFSET ?
    `,
    args: [userId, limit, offset]
  });
  return result.rows;
};

const updateMerchantStats = async (merchantId: string) => {
  const result = await db.execute({
    sql: 'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE merchant_id = ?',
    args: [merchantId]
  });
  const stats = result.rows[0] as unknown as { avg_rating: number, count: number };
  
  if (stats) {
    await merchantModel.updateMerchantRating(merchantId, stats.avg_rating || 0, stats.count || 0);
  }
};
