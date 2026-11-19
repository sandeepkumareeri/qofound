# Qofound Project Structure

```
qofound/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   ├── pull_request_template.md
│   └── workflows/
│       └── ci.yml
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── signup/
│   │   ├── auth/
│   │   │   ├── callback/route.ts
│   │   │   └── signup/page.tsx
│   │   ├── api/
│   │   ├── companies/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/
│   │   │       └── page.tsx
│   │   ├── dashboard/
│   │   │   ├── page.tsx
│   │   │   ├── create/
│   │   │   │   └── page.tsx
│   │   │   └── [slug]/
│   │   │       └── edit/
│   │   │           └── page.tsx
│   │   ├── believer/
│   │   │   └── page.tsx
│   │   ├── admin/
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── companies/
│   │   │   └── company-card.tsx
│   │   ├── navbar.tsx
│   │   ├── footer.tsx
│   │   ├── providers.tsx
│   │   └── ui/
│   │       ├── button.tsx
│   │       ├── form.tsx
│   │       ├── input.tsx
│   │       ├── select.tsx
│   │       ├── checkbox.tsx
│   │       ├── badge.tsx
│   │       ├── card.tsx
│   │       ├── table.tsx
│   │       ├── separator.tsx
│   │       ├── toast.tsx
│   │       ├── supabase-notice.tsx
│   │       └── ...
│   ├── lib/
│   │   ├── ai.ts
│   │   ├── ai-helpers.ts
│   │   ├── database.types.ts
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   └── admin.ts
│   │   ├── actions/
│   │   │   ├── companies.ts
│   │   │   ├── milestones.ts
│   │   │   ├── evidence.ts
│   │   │   ├── follows.ts
│   │   │   └── updates.ts
│   │   ├── validations.ts
│   │   ├── utils.ts
│   │   └── test/
│   │       └── setup.ts
│   ├── lib/validations.test.ts
│   ├── lib/ai-helpers.test.ts
│   └── middleware.ts
├── eslint.config.mjs
├── vitest.config.ts
├── tsconfig.json
├── next.config.ts
├── package.json
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── ROADMAP.md
├── ARCHITECTURE.md
├── PROJECT_STRUCTURE.md
└── CHANGELOG.md
```

## Key Directories

| Directory | Purpose |
|-----------|---------|
| `src/app/` | Next.js App Router pages and route handlers |
| `src/components/ui/` | shadcn/ui base components |
| `src/components/companies/` | Company-specific components |
| `src/lib/actions/` | Server Actions (data mutations) |
| `src/lib/supabase/` | Supabase client configurations |
| `src/lib/test/` | Test setup and utilities |
| `src/lib/validations.ts` | Zod schemas for input validation |
