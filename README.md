# Next.js SaaS Boilerplate

A modern SaaS boilerplate with Next.js 15, Hono, Clerk, Stripe, and Drizzle.

## Stack

- **Runtime**: Bun
- **Framework**: Next.js 15 (App Router + Turbopack)
- **API**: Hono (type-safe RPC)
- **Auth**: Clerk
- **Database**: PostgreSQL (Neon) + Drizzle ORM
- **Payments**: Stripe
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **State**: TanStack Query + Zustand
- **Validation**: Zod
- **Linting**: Biome

## Quick Start

```bash
# Clone
git clone https://github.com/your-user/next-saas-boilerplate.git my-app
cd my-app

# Install
bun install

# Setup environment
cp .env.example .env.local
# Fill in the required values

# Run migrations
bun run db:generate
bun run db:push

# Start dev server
bun dev
```

## Environment Variables

Create a `.env.local` file with:

```env
# Database (Neon - https://neon.tech)
DATABASE_URL="postgresql://..."

# Clerk (https://clerk.com)
CLERK_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."

# Stripe (https://stripe.com)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Scripts

| Command | Description |
|---------|-------------|
| `bun dev` | Start development server |
| `bun build` | Build for production |
| `bun start` | Start production server |
| `bun lint` | Lint code with Biome |
| `bun lint:fix` | Fix lint issues |
| `bun db:generate` | Generate migrations |
| `bun db:push` | Push schema to database |
| `bun db:migrate` | Run migrations |
| `bun db:studio` | Open Drizzle Studio |

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Auth pages (sign-in, sign-up)
│   ├── (dashboard)/        # Protected dashboard pages
│   ├── api/                # API routes (Hono)
│   └── layout.tsx          # Root layout
├── features/               # Feature modules (FSD)
├── server/                 # Backend code
│   ├── api/                # Hono API
│   │   ├── routes/         # API routes
│   │   └── middleware/     # API middleware
│   └── db/                 # Database (Drizzle)
│       └── schema/         # Database schemas
└── shared/                 # Shared code
    ├── components/         # UI components
    ├── hooks/              # React hooks
    ├── lib/                # Utilities
    └── types/              # TypeScript types
```

## Stripe Setup

1. Create products/prices in [Stripe Dashboard](https://dashboard.stripe.com)
2. Add price IDs to `src/shared/lib/stripe.ts`
3. Set up webhook endpoint: `https://your-domain.com/api/webhooks/stripe`
4. Listen to events: `checkout.session.completed`, `customer.subscription.*`, `invoice.*`

### Local Webhook Testing

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login and forward webhooks
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## API Routes (Hono)

The API is built with Hono and mounted at `/api`. All routes are type-safe.

```typescript
// Server-side
import { api } from '@/shared/lib/api-client'

const res = await api.api.health.$get()
const data = await res.json()

// Client-side with TanStack Query
import { useHealthCheck } from '@/shared/hooks'

const { data, isLoading } = useHealthCheck()
```

### Available Routes

- `GET /api/health` - Health check
- `POST /api/billing/checkout` - Create Stripe checkout session
- `POST /api/billing/portal` - Create Stripe portal session
- `GET /api/billing/subscription` - Get current subscription
- `POST /api/billing/cancel` - Cancel subscription

## Adding Features

Follow Feature-Sliced Design:

```
src/features/
└── my-feature/
    ├── components/    # Feature-specific components
    ├── hooks/         # Feature-specific hooks
    ├── actions/       # Server actions
    └── types.ts       # Feature types
```

Rules:
- Features don't import from other features
- Features import from `shared/`
- Move to `shared/` only if used 3+ times

## Deploy

### Vercel (Recommended)

1. Push to GitHub
2. Import in [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy

### Other Platforms

The boilerplate is compatible with any platform that supports Next.js:
- Railway
- Render
- AWS Amplify
- Self-hosted (Docker)

## License

MIT
