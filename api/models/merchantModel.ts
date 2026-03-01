import { db } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import { ResultSet } from '@libsql/client';

export interface Merchant {
  id: string;
  name: string;
  address: string;
  phone?: string;
  category: string;
  description?: string;
  business_hours?: string;
  average_rating: number;
  review_count: number;
  owner_id?: string;
  images?: string; // JSON string
  created_at: string;
  updated_at: string;
}

export const createMerchant = async (merchant: Omit<Merchant, 'id' | 'created_at' | 'updated_at' | 'average_rating' | 'review_count'>): Promise<Merchant> => {
  const id = uuidv4();
  await db.execute({
    sql: `
      INSERT INTO merchants (id, name, address, phone, category, description, business_hours, owner_id, images)
      VALUES (:id, :name, :address, :phone, :category, :description, :business_hours, :owner_id, :images)
    `,
    args: { ...merchant, id } as any
  });
  return (await getMerchantById(id))!;
};

export const getMerchantById = async (id: string): Promise<Merchant | undefined> => {
  const result = await db.execute({
    sql: 'SELECT * FROM merchants WHERE id = ?',
    args: [id]
  });
  return result.rows[0] as unknown as Merchant | undefined;
};

export const getMerchants = async (filters: { category?: string; search?: string; limit?: number; offset?: number }): Promise<Merchant[]> => {
  let query = 'SELECT * FROM merchants WHERE 1=1';
  const params: any[] = [];

  if (filters.category) {
    query += ' AND category = ?';
    params.push(filters.category);
  }

  if (filters.search) {
    query += ' AND (name LIKE ? OR description LIKE ?)';
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  query += ' ORDER BY average_rating DESC, created_at DESC';

  if (filters.limit) {
    query += ' LIMIT ?';
    params.push(filters.limit);
  }

  if (filters.offset) {
    query += ' OFFSET ?';
    params.push(filters.offset);
  }

  const result = await db.execute({
    sql: query,
    args: params
  });
  return result.rows as unknown as Merchant[];
};

export const updateMerchantRating = async (id: string, rating: number, count: number): Promise<void> => {
  await db.execute({
    sql: 'UPDATE merchants SET average_rating = ?, review_count = ? WHERE id = ?',
    args: [rating, count, id]
  });
};
