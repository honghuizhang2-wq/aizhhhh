# PixelForge — AI Image Transformation SaaS

Transform any image with AI. Upload, choose a style, create stunning artwork.

## Tech Stack

- **Frontend**: Next.js 14 + Tailwind CSS
- **Database**: Supabase (PostgreSQL) + Prisma ORM
- **Auth**: Supabase Auth
- **Storage**: Supabase Storage
- **Payment**: Stripe
- **AI**: Stability AI (SD3.5)
- **Deployment**: Vercel

## Quick Start

### 1. Clone & Install

```bash
cd img2img-saas
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a project
2. Copy your project URL and keys from Settings → API
3. Get your database URL from Settings → Database → Connection String

### 3. Set Up Stripe

1. Go to [stripe.com](https://stripe.com) and create an account
2. Get your API keys from Developers → API Keys
3. Set up webhook endpoint (see below)

### 4. Get Stability AI Key

1. Go to [platform.stability.ai](https://platform.stability.ai)
2. Create an API key (you get $2 free credits)

### 5. Configure Environment

```bash
cp .env.example .env.local
```

Fill in your keys in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxx
DATABASE_URL=postgresql://postgres:xxx@xxx.supabase.co:5432/postgres
STABILITY_API_KEY=sk-xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_EMAILS=your@email.com
```

### 6. Set Up Database

```bash
npx prisma db push
npx prisma generate
```

### 7. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Stripe Webhook (for production)

1. In Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://your-domain.com/api/payment`
3. Select event: `checkout.session.completed`
4. Copy the signing secret to `STRIPE_WEBHOOK_SECRET`

## Deployment

### Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Database

Supabase handles hosting. Just run `prisma db push` against your Supabase DB.

## Project Structure

```
app/
├── page.tsx              # Landing page
├── login/page.tsx        # Login
├── register/page.tsx     # Register
├── studio/page.tsx       # Creation workspace
├── pricing/page.tsx      # Pricing page
├── dashboard/page.tsx    # User dashboard
├── admin/page.tsx        # Admin panel
└── api/
    ├── generate/route.ts # Image generation API
    ├── payment/route.ts  # Stripe checkout + webhook
    └── admin/route.ts    # Admin API
lib/
├── supabase.ts           # Supabase client
├── stripe.ts             # Stripe config + packages
├── stability.ts          # Stability AI adapter
├── prisma.ts             # Prisma client
└── auth.ts               # Auth helpers
```

## License

MIT
