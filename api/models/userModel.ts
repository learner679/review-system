import { db } from '../db.js';
import { ResultSet } from '@libsql/client';

export interface User {
  id: string;
  email: string;
  username: string;
  password_hash: string;
  avatar?: string;
  email_verified: boolean;
  role: 'user' | 'merchant' | 'admin';
  created_at: string;
  updated_at: string;
}

export const createUser = async (user: Omit<User, 'created_at' | 'updated_at'>): Promise<User> => {
  await db.execute({
    sql: `
      INSERT INTO users (id, email, username, password_hash, avatar, email_verified, role)
      VALUES (:id, :email, :username, :password_hash, :avatar, :email_verified, :role)
    `,
    args: user as any
  });
  return (await getUserByEmail(user.email))!;
};

export const getUserByEmail = async (email: string): Promise<User | undefined> => {
  const result = await db.execute({
    sql: 'SELECT * FROM users WHERE email = ?',
    args: [email]
  });
  return result.rows[0] as unknown as User | undefined;
};

export const getUserById = async (id: string): Promise<User | undefined> => {
  const result = await db.execute({
    sql: 'SELECT * FROM users WHERE id = ?',
    args: [id]
  });
  return result.rows[0] as unknown as User | undefined;
};

export const updateUser = async (id: string, updates: Partial<User>): Promise<User | undefined> => {
  const fields = Object.keys(updates).filter(key => key !== 'id').map(key => `${key} = :${key}`);
  if (fields.length === 0) return getUserById(id);

  await db.execute({
    sql: `UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = :id`,
    args: { ...updates, id } as any
  });
  return getUserById(id);
};
