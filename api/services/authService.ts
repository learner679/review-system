import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import * as userModel from '../models/userModel.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export const register = async (email: string, username: string, password: string): Promise<userModel.User> => {
  const existingUser = await userModel.getUserByEmail(email);
  if (existingUser) {
    throw new Error('User already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  const newUser = await userModel.createUser({
    id: uuidv4(),
    email,
    username,
    password_hash: hash,
    email_verified: false,
    role: 'user',
  });

  return newUser;
};

export const login = async (email: string, password: string) => {
  const user = await userModel.getUserByEmail(email);
  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
  
  const { password_hash, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET);
};
