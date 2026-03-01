# 部署指南 (Deployment Guide)

本项目已针对 Vercel 部署进行了优化，使用 `@libsql/client` 替代了本地 SQLite 文件，支持连接到 Turso 等远程数据库。

## 1. 准备数据库 (Turso)

由于 Vercel Serverless 环境不支持写入本地文件，您需要使用云数据库。推荐使用 [Turso](https://turso.tech/) (基于 libSQL，兼容 SQLite)。

1. 注册并登录 Turso。
2. 创建一个新的数据库：`turso db create review-system`
3. 获取数据库 URL：`turso db show review-system --url`
   - 格式如：`libsql://review-system-yourname.turso.io`
4. 获取认证 Token：`turso db tokens create review-system`

## 2. 部署到 Vercel

1. 将代码提交到 GitHub 仓库。
2. 登录 Vercel，点击 "Add New..." -> "Project"。
3. 选择您的 GitHub 仓库并导入。
4. 在 **Environment Variables** (环境变量) 部分添加以下变量：
   - `DATABASE_URL`: 您的 Turso 数据库 URL (例如 `libsql://...`)
   - `DATABASE_AUTH_TOKEN`: 您的 Turso 认证 Token
   - `JWT_SECRET`: 设置一个随机的安全字符串用于用户认证
5. 点击 **Deploy**。

## 3. 初始化数据库

部署完成后，数据库是空的。您需要访问一次初始化接口来创建表结构和种子数据。

1. 访问您的 Vercel 项目域名，例如 `https://review-system.vercel.app`。
2. 在浏览器中访问初始化 API：`https://review-system.vercel.app/api/init`
3. 如果看到 `{"success":true,"message":"Database initialized successfully"}`，说明数据库已就绪。

## 本地开发

在本地开发时，如果没有设置 `DATABASE_URL` 环境变量，系统将默认使用本地文件 `database.sqlite`。
如果您想在本地连接远程数据库，请在 `.env` 文件中设置上述环境变量。
