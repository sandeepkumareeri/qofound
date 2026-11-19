# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

Qofound takes security seriously. If you discover a security vulnerability,
please report it responsibly.

### Do NOT

- Create a public GitHub issue for the vulnerability
- Share the vulnerability publicly before it has been addressed
- Attempt to access data that does not belong to you

### Do

- Email the maintainers with a detailed description of the vulnerability
- Include steps to reproduce the issue
- Include any relevant proof-of-concept code or screenshots
- Give us reasonable time to investigate and respond before disclosing publicly

## Security Practices

Qofound follows these security practices:

- **Row Level Security (RLS):** All database access is enforced through Supabase RLS policies
- **No secrets in frontend:** All sensitive configuration lives in server-side environment variables
- **No investment transactions:** Qofound never issues shares, collects investment money, or facilitates securities offerings
- **No fabricated data:** All company information is founder-submitted and labelled accordingly
- **Audit logging:** All mutations are recorded in an audit log
- **Input validation:** All user inputs are validated with Zod schemas

## Scope

This security policy covers the Qofound application code and infrastructure. Third-party services (Supabase, Vercel, etc.) have their own security policies.
