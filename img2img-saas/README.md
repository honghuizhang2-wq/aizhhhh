# PixelForge — AI 图片风格转换 SaaS

上传任意图片，用 AI 变换风格。**完全免费**。

## 技术栈

- **前端**: Next.js 14 + Tailwind CSS
- **数据库**: Supabase (PostgreSQL) + Prisma ORM
- **认证**: Supabase Auth
- **存储**: Supabase Storage
- **AI**: Cloudflare Workers AI (免费)
- **部署**: Vercel

## 为什么免费？

使用 Cloudflare Workers AI 提供的免费推理服务，每天 10,000 次调用额度。无需信用卡，没有隐藏收费。

## 快速开始

### 1. 克隆 & 安装

```bash
cd img2img-saas
npm install
```

### 2. 设置 Supabase

1. 去 [supabase.com](https://supabase.com) 创建项目
2. 复制 Settings → API 中的 URL 和 Key
3. 复制 Settings → Database → Connection String 中的数据库 URL

### 3. 设置 Cloudflare Workers AI

1. 去 [dash.cloudflare.com](https://dash.cloudflare.com) 登录
2. 复制 Account ID (在任意域名的 Overview 页面右侧)
3. 创建 API Token: Profile → API Tokens → Create Token → Workers AI 模板

### 4. 配置环境变量

```bash
cp .env.example .env.local
```

填入你的密钥：

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxx
DATABASE_URL=postgresql://postgres:xxx@xxx.supabase.co:5432/postgres
CLOUDFLARE_ACCOUNT_ID=xxx
CLOUDFLARE_API_TOKEN=xxx
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_EMAILS=your@email.com
```

### 5. 初始化数据库

```bash
npx prisma db push
npx prisma generate
```

### 6. 运行

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)

## 部署

### Vercel

1. Push 到 GitHub
2. 在 Vercel 导入项目
3. 添加环境变量
4. 部署

### 数据库

Supabase 托管数据库，直接 `prisma db push` 即可。

## 项目结构

```
app/
├── page.tsx              # 首页
├── login/page.tsx        # 登录
├── register/page.tsx     # 注册
├── studio/page.tsx       # 创作工作台
├── pricing/page.tsx      # 价格页（免费）
├── dashboard/page.tsx    # 用户面板
├── admin/page.tsx        # 管理后台
└── api/
    ├── generate/route.ts # 图片生成 API
    └── admin/route.ts    # 管理 API
lib/
├── cloudflare-ai.ts      # Cloudflare Workers AI 适配器
├── storage.ts            # Supabase Storage 上传
├── supabase.ts           # Supabase 客户端
├── prisma.ts             # Prisma 客户端
└── auth.ts               # 认证 + 每日额度管理
```

## 免费额度

- 每人每天 30 次图片生成
- 每天 00:00 UTC 重置
- 注册即送，无需信用卡

## License

MIT
