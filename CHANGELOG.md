# Changelog

All notable changes to Qofound will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] — 2026-11-19

### Added

- Company Passport: create, edit, publish, view
- Public company discovery with industry/country/stage/product filters
- Founder dashboard: milestone management, evidence upload, company updates
- Believer dashboard: follow companies, track progress
- Admin dashboard: company submissions, audit log
- Supabase Auth with profiles (founder, believer, admin roles)
- Row Level Security (RLS) on all tables
- Configurable AI module (mock, Anthropic, OpenAI)
- Evidence labeling: founder_submitted, reviewed, independently_verified
- TeacherDox pilot company (founder-supplied info, marked unverified)
- Audit logging for all mutations
- Next.js 16 App Router, TypeScript strict, Tailwind CSS v4, shadcn/ui v4
- Vitest + React Testing Library test suite
- GitHub CI workflow, issue templates, PR template
- Apache-2.0 license

### Security

- No investment transactions
- No fabricated data
- No secrets in frontend
- Non-transactional First Believer Round boundaries
