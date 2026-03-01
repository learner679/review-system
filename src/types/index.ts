export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  role: 'user' | 'merchant' | 'admin';
}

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
}

export interface Review {
  id: string;
  user_id: string;
  merchant_id: string;
  rating: number;
  content: string;
  images?: string;
  created_at: string;
  username?: string;
  avatar?: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
  message?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
