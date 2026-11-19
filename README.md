# Qofound

Open infrastructure for discovering, documenting and understanding early-stage companies seeking their first external capital.

## What is Qofound?

Qofound is an open-source platform that helps early-stage companies create a **Company Passport** — a self-declared, verifiable profile of their business. Founders document their company's problem, solution, product, market, team, milestones, and evidence. Supporters ("believers") can follow companies and track their progress.

### Core Principles

- **No investment transactions.** Qofound never issues shares, collects investment money, or facilitates securities offerings.
- **No fabricated data.** All company information is founder-submitted and labelled accordingly.
- **No secrets in the frontend.** All sensitive configuration lives in environment variables on the server.
- **Non-transactional boundaries.** First Believer Round intentions are non-binding and founder-defined.
- **Transparency.** Evidence labels show whether a claim is founder-submitted, reviewed, or independently verified.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS v4, shadcn/ui v4, Geist fonts
- **Database:** Supabase (Postgres + Row Level Security)
- **Auth:** Supabase Auth
- **Forms:** React Hook Form + Zod
- **Testing:** Vitest + React Testing Library
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js 20+
- A Supabase account (for the database and auth)
- npm, yarn, pnpm, or bun

### 1. Clone the repository

```bash
git clone https://github.com/your-org/qofound.git
cd qofound
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Required variables:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only, admin client) |

### 4. Set up the database

Run the Supabase migrations in your Supabase project to create the required tables and Row Level Security policies:

```sql
-- See supabase/migrations/ for the full schema
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### 6. Run tests

```bash
npm test
```

### 7. Run lint

```bash
npm run lint
```

### 8. Type check

```bash
npx tsc --noEmit
```

## Company Passport

Each company gets a public Company Passport at `/companies/[slug]` containing:

- Company identity (name, slug, one-line description, industry, country, city)
- Problem, solution, and product description
- Market and business model
- Team members
- Milestones (planned and achieved)
- Evidence and supporting documents (with labels)
- Published company updates
- Funding history declaration

## Founder Dashboard

Founders can:

- Create and edit their Company Passport
- Add and manage milestones
- Upload evidence documents
- Publish company updates
- Toggle publication status

Routes are under `/dashboard/[slug]/edit` and `/dashboard/create`.

## Security

Qofound uses Supabase Row Level Security (RLS) to ensure:

- Founders can only read/write their own companies
- Evidence can only be modified by the company founder
- Audit logs record all mutations
- The admin dashboard is restricted to users with the `admin` role

See [SECURITY.md](./SECURITY.md) for the full security policy.

## License

Apache-2.0. See [LICENSE](./LICENSE).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for how to get started.

## Code of Conduct

See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
