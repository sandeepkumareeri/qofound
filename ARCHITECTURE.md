# Qofound Architecture

## Overview

Qofound is a Next.js 16 App Router application with TypeScript strict mode, Tailwind CSS v4, shadcn/ui v4, and Supabase for authentication, database, and storage.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4, shadcn/ui v4 |
| Fonts | Geist (via next/font) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Forms | React Hook Form + Zod |
| State | React (useState, useTransition) |
| Testing | Vitest + React Testing Library |
| Deployment | Vercel |

## Database Schema

Tables (all in `public` schema with RLS enabled):

- **profiles** — user profiles (id, full_name, email, role, created_at)
- **companies** — company passports (id, slug, name, founder_id, stage, published, is_pilot, etc.)
- **company_members** — team members linked to companies
- **milestones** — company milestones (title, date, status, evidence_links)
- **evidence** — supporting documents (title, description, file_url, label, uploaded_by)
- **company_updates** — published updates (title, body, published_at, created_by)
- **follows** — believer-company follow relationships
- **watchlists** — user watchlists
- **watchlist_items** — items in watchlists
- **audit_log** — audit trail of all mutations

## Security Model

### Row Level Security (RLS)

All tables have RLS enabled. Key policies:

- `profiles`: Users can read all profiles; users can update their own profile
- `companies`: Founders can read/write their own companies; public can read published companies
- `company_members`: Founders can manage members of their companies
- `milestones`: Founders can manage milestones of their companies
- `evidence`: Founders can manage evidence for their companies
- `follows`: Believers can manage their own follows
- `audit_log`: Insert-only; readable by admins

### Server Clients

- `createServerClient()` — async, cookie-based, for Server Components and Server Actions
- `createBrowserSupabaseClient()` — for Client Components (browser)
- `createAdminClient()` — service role, server-only, for admin operations

## AI Module

Configurable via `AI_PROVIDER` environment variable:

- `mock` (default) — returns mock responses, labelled "ai-generated"
- `anthropic` — uses Anthropic Claude
- `openai` — uses OpenAI GPT

All AI output is labelled with one of: `ai-generated`, `founder_submitted`, `reviewed`, `independently_verified`.

## Non-Transactional Boundaries

Qofound explicitly does not:
- Facilitate investment transactions
- Issue shares or collect investment money
- Verify founder claims unless marked "independently verified"

First Believer Round intentions are non-binding and founder-defined.
