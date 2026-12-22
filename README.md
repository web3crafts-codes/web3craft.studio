# Web3Craft

Internal-team, multi-service digital agency platform built as a **Next.js App Router (TypeScript)** modular monolith backed by **Supabase** (PostgreSQL, Auth + MFA AAL2, RLS, Storage), **Resend** (transactional email + outbox drain), **Cloudflare Turnstile**, and **Tailwind CSS v4**.

> Permanent project rules: [AGENTS.md](./AGENTS.md) • Decisions: [DECISIONS.md](./DECISIONS.md) • Progress: [PROGRESS.md](./PROGRESS.md)

## Quick Start (Local Development)
1. Install dependencies:
   ```powershell
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your **development-only** keys (Supabase URL, Publishable key, Secret key, Resend API key, Turnstile keys, `INTERNAL_CRON_SECRET`).
3. Run the ordered SQL migrations in your dev Supabase SQL Editor:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_and_rpcs.sql`
4. Optional dev seed (categories, 8 services, dev-preview case studies/team/insights):
   ```powershell
   node scripts/seed-dev-supabase.mjs
   ```
5. Start the dev server:
   ```powershell
   npm run dev
   ```

## Scripts
- `npm run dev` — Start local development server (`http://localhost:3000`)
- `npm run build` — Production build into `.next-build/` (isolated from `.next/`)
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm run lint` — ESLint check
- `npm run test:unit` — Run unit tests (`tests/unit/*.test.mts`)
- `npm run test:integration` — Run live API & security tests against `http://localhost:3000` (`tests/integration/*.test.mts`)

## Security Architecture
- All `/admin/*` routes and `/api/v1/admin/*` endpoints enforce active staff profile + **MFA Assurance Level 2 (AAL2)** + permission checks + PostgreSQL **Row-Level Security (RLS)**.
- Public routes read `published` records only (and `approved` consent for case studies & testimonials).
- Cookie-authenticated mutations enforce same-origin CSRF checks, strict Zod schemas (`.strict()`), and optimistic `version` concurrency.
- Media uploads validate magic bytes (JPEG/PNG/WebP/AVIF, max 10MB) and reject SVG/scripts by default.
