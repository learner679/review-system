import { createClient } from '@libsql/client';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const url = process.env.DATABASE_URL || `file:${path.join(__dirname, '..', 'database.sqlite')}`;
const authToken = process.env.DATABASE_AUTH_TOKEN;

export const db = createClient({
  url,
  authToken,
});

const schema = `
-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    username TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    avatar TEXT,
    email_verified BOOLEAN DEFAULT 0,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'merchant', 'admin')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- Create merchants table
CREATE TABLE IF NOT EXISTS merchants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT,
    category TEXT NOT NULL,
    description TEXT,
    business_hours TEXT,
    average_rating REAL DEFAULT 0,
    review_count INTEGER DEFAULT 0,
    owner_id TEXT,
    images TEXT, -- JSON string array
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_merchants_category ON merchants(category);
CREATE INDEX IF NOT EXISTS idx_merchants_rating ON merchants(average_rating);
CREATE INDEX IF NOT EXISTS idx_merchants_name ON merchants(name);

-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    merchant_id TEXT NOT NULL,
    rating REAL NOT NULL CHECK (rating >= 1 AND rating <= 5),
    content TEXT NOT NULL CHECK (LENGTH(content) <= 200),
    images TEXT, -- JSON string array
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (merchant_id) REFERENCES merchants(id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_merchant_id ON reviews(merchant_id);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at DESC);

-- Create favorites table
CREATE TABLE IF NOT EXISTS favorites (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    merchant_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (merchant_id) REFERENCES merchants(id),
    UNIQUE(user_id, merchant_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_merchant_id ON favorites(merchant_id);
`;

export async function initDB() {
  try {
    console.log('Initializing database...');
    // Split schema by semicolon to execute one by one (libsql client might not support multi-statement in one call depending on protocol)
    // Actually standard execute supports it if it's a local file, but for remote HTTP it might be strict.
    // Safest is to split.
    const statements = schema.split(';').filter(s => s.trim());
    for (const stmt of statements) {
      await db.execute(stmt);
    }
    console.log('Database initialized successfully.');

    // Seed data if users table is empty
    const userCountResult = await db.execute('SELECT COUNT(*) as count FROM users');
    const userCount = userCountResult.rows[0].count as number;
    
    if (userCount === 0) {
      console.log('Seeding database...');
      const seedSql = `
        INSERT INTO users (id, email, username, password_hash, email_verified, role) VALUES
        ('user1', 'test@example.com', '测试用户', '$2a$10$wJ.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k', 1, 'user'),
        ('merchant_owner1', 'merchant@example.com', '商户老板', '$2a$10$wJ.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k.0k', 1, 'merchant');

        INSERT INTO merchants (id, name, address, phone, category, description, business_hours, average_rating, review_count, owner_id, images) VALUES
        ('merchant_1', '老北京炸酱面', '北京市东城区南锣鼓巷88号', '010-88888888', '餐饮', '正宗老北京味道，百年传承。', '09:00-21:00', 4.8, 128, 'merchant_owner1', '["https://images.unsplash.com/photo-1555126634-323283e090fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"]'),
        ('merchant_2', '星光咖啡馆', '上海市静安区南京西路123号', '021-66666666', '咖啡', '安静舒适的环境，精选阿拉比卡豆。', '08:00-22:00', 4.5, 86, 'merchant_owner1', '["https://images.unsplash.com/photo-1509042239860-f550ce710b93?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"]'),
        ('merchant_3', '潮流服饰', '广州市天河区天河路228号', '020-33333333', '购物', '最新潮流款式，年轻人首选。', '10:00-22:00', 4.2, 56, 'merchant_owner1', '["https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"]'),
        ('merchant_4', 'IMAX影城', '深圳市南山区科技园', '0755-22222222', '娱乐', '顶级视听享受，震撼观影体验。', '10:00-02:00', 4.9, 210, 'merchant_owner1', '["https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"]'),
        ('merchant_5', '阳光便利店', '成都市锦江区春熙路', '028-11111111', '服务', '24小时便利服务，随时为您守候。', '00:00-24:00', 4.0, 32, 'merchant_owner1', '["https://images.unsplash.com/photo-1604719312566-b7cb0463d3a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"]');

        INSERT INTO reviews (id, user_id, merchant_id, rating, content, created_at) VALUES
        ('review_1', 'user1', 'merchant_1', 5, '味道太正宗了，强烈推荐！', datetime('now', '-2 days')),
        ('review_2', 'user1', 'merchant_2', 4, '环境不错，咖啡也好喝，就是有点贵。', datetime('now', '-1 days'));
      `;
      
      const seedStatements = seedSql.split(';').filter(s => s.trim());
      for (const stmt of seedStatements) {
        await db.execute(stmt);
      }
      console.log('Seed data inserted successfully.');
    }
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
}
