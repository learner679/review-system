## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[RESTful API]
    C --> D[Node.js Express后端]
    D --> E[SQLite数据库]
    D --> F[邮件服务]

    subgraph "前端层"
        B
    end

    subgraph "后端层"
        C
        D
    end

    subgraph "数据层"
        E
    end

    subgraph "外部服务"
        F
    end
```

## 2. 技术描述

- **前端**: React@18 + Vite + Tailwind CSS
- **初始化工具**: Vite
- **后端**: Node.js@18 + Express@4
- **数据库**: SQLite3
- **邮件服务**: Nodemailer
- **认证**: JWT (JSON Web Token)
- **文件上传**: Multer
- **数据验证**: Joi

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页，展示推荐商户和搜索功能 |
| /search | 搜索页面，支持商户名称和分类筛选 |
| /merchant/:id | 商户详情页，展示商户信息和评论 |
| /login | 登录页面 |
| /register | 注册页面，包含邮箱验证 |
| /profile | 用户个人中心 |
| /merchant/manage | 商户管理页面（需要权限） |

## 4. API定义

### 4.1 认证相关API

**用户注册**
```
POST /api/auth/register
```

请求参数：
| 参数名 | 类型 | 必需 | 描述 |
|--------|------|------|------|
| email | string | 是 | 用户邮箱地址 |
| password | string | 是 | 用户密码（至少6位） |
| username | string | 是 | 用户名 |

响应：
```json
{
  "success": true,
  "message": "注册成功，请查看邮箱验证",
  "data": {
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com"
  }
}
```

**用户登录**
```
POST /api/auth/login
```

请求参数：
| 参数名 | 类型 | 必需 | 描述 |
|--------|------|------|------|
| email | string | 是 | 用户邮箱地址 |
| password | string | 是 | 用户密码 |

响应：
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "username": "用户名",
      "email": "user@example.com"
    }
  }
}
```

**邮箱验证**
```
GET /api/auth/verify/:token
```

### 4.2 商户相关API

**获取商户列表**
```
GET /api/merchants
```

查询参数：
| 参数名 | 类型 | 必需 | 描述 |
|--------|------|------|------|
| page | number | 否 | 页码，默认1 |
| limit | number | 否 | 每页数量，默认20 |
| category | string | 否 | 分类筛选 |
| search | string | 否 | 搜索关键词 |
| sortBy | string | 否 | 排序字段（rating, createdAt） |

**获取商户详情**
```
GET /api/merchants/:id
```

**创建商户**
```
POST /api/merchants
```

请求体：
```json
{
  "name": "商户名称",
  "address": "详细地址",
  "phone": "联系电话",
  "category": "餐饮",
  "description": "商户描述",
  "businessHours": "09:00-21:00",
  "images": ["image1.jpg", "image2.jpg"]
}
```

### 4.3 评论相关API

**获取商户评论**
```
GET /api/merchants/:merchantId/reviews
```

查询参数：
| 参数名 | 类型 | 必需 | 描述 |
|--------|------|------|------|
| page | number | 否 | 页码，默认1 |
| limit | number | 否 | 每页数量，默认10 |

**发表评价**
```
POST /api/reviews
```

请求体：
```json
{
  "merchantId": "123e4567-e89b-12d3-a456-426614174000",
  "rating": 4.5,
  "content": "评论内容，不超过200字",
  "images": ["review1.jpg"]
}
```

## 5. 服务器架构图

```mermaid
graph TD
    A[客户端请求] --> B[路由层 Routes]
    B --> C[中间件层 Middleware]
    C --> D[控制器层 Controllers]
    D --> E[服务层 Services]
    E --> F[数据访问层 Models]
    F --> G[(SQLite数据库)]

    subgraph "Express服务器"
        B
        C
        D
        E
        F
    end
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    USER ||--o{ REVIEW : writes
    USER ||--o{ MERCHANT : owns
    MERCHANT ||--o{ REVIEW : receives
    USER ||--o{ FAVORITE : creates
    MERCHANT ||--o{ FAVORITE : bookmarked

    USER {
        string id PK
        string email UK
        string username
        string password_hash
        string avatar
        boolean email_verified
        string role
        datetime created_at
        datetime updated_at
    }

    MERCHANT {
        string id PK
        string name
        string address
        string phone
        string category
        string description
        string business_hours
        float average_rating
        int review_count
        string owner_id FK
        datetime created_at
        datetime updated_at
    }

    REVIEW {
        string id PK
        string user_id FK
        string merchant_id FK
        float rating
        string content
        string images
        datetime created_at
        datetime updated_at
    }

    FAVORITE {
        string id PK
        string user_id FK
        string merchant_id FK
        datetime created_at
    }
```

### 6.2 数据定义语言

**用户表 (users)**
```sql
-- 创建用户表
CREATE TABLE users (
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

-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
```

**商户表 (merchants)**
```sql
-- 创建商户表
CREATE TABLE merchants (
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
    images TEXT, -- JSON字符串存储图片URL数组
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

-- 创建索引
CREATE INDEX idx_merchants_category ON merchants(category);
CREATE INDEX idx_merchants_rating ON merchants(average_rating);
CREATE INDEX idx_merchants_name ON merchants(name);
```

**评论表 (reviews)**
```sql
-- 创建评论表
CREATE TABLE reviews (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    merchant_id TEXT NOT NULL,
    rating REAL NOT NULL CHECK (rating >= 1 AND rating <= 5),
    content TEXT NOT NULL CHECK (LENGTH(content) <= 200),
    images TEXT, -- JSON字符串存储图片URL数组
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (merchant_id) REFERENCES merchants(id)
);

-- 创建索引
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_merchant_id ON reviews(merchant_id);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);
```

**收藏表 (favorites)**
```sql
-- 创建收藏表
CREATE TABLE favorites (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    merchant_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (merchant_id) REFERENCES merchants(id),
    UNIQUE(user_id, merchant_id)
);

-- 创建索引
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_favorites_merchant_id ON favorites(merchant_id);
```

**初始化数据**
```sql
-- 插入测试用户
INSERT INTO users (id, email, username, password_hash, email_verified, role) VALUES
('user1', 'test@example.com', '测试用户', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1, 'user');

-- 插入测试商户
INSERT INTO merchants (id, name, address, phone, category, description, business_hours, average_rating, review_count, images) VALUES
('merchant1', '美味餐厅', '北京市朝阳区xxx路123号', '010-12345678', '餐饮', '正宗川菜，环境优雅', '09:00-21:00', 4.5, 2, '["restaurant1.jpg", "restaurant2.jpg"]'),
('merchant2', '时尚服装店', '北京市海淀区xxx街456号', '010-87654321', '购物', '潮流服饰，品质保证', '10:00-22:00', 4.2, 1, '["clothing1.jpg"]');

-- 插入测试评论
INSERT INTO reviews (id, user_id, merchant_id, rating, content, images) VALUES
('review1', 'user1', 'merchant1', 5, '味道很棒，服务也很好！', '["food1.jpg"]'),
('review2', 'user1', 'merchant1', 4, '菜品丰富，价格合理', null);
```