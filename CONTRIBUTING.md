# Contributing to Qofound

Thank you for considering contributing to Qofound! We welcome contributions from the community.

## How to Contribute

### Reporting Issues

Use the GitHub issue templates to report bugs or request features. Please provide as much detail as possible.

### Submitting Pull Requests

1. **Fork the repository** and create your branch from `main`.
2. **Install dependencies** with `npm install`.
3. **Create a branch** for your change: `git checkout -b feature/your-feature-name`.
4. **Make your changes** and ensure they follow the project's coding standards.
5. **Run the checks:**
   ```bash
   npx tsc --noEmit      # Type check
   npm run lint          # Lint
   npm test              # Tests
   ```
6. **Commit your changes** with a clear commit message.
7. **Push to your fork** and open a Pull Request.

### Pull Request Checklist

- [ ] `npx tsc --noEmit` passes
- [ ] `npm run lint` passes
- [ ] `npm test` passes
- [ ] Changes are tested (unit or integration tests where applicable)
- [ ] Documentation is updated (if applicable)
- [ ] Commit message follows conventional format

## Coding Standards

- TypeScript strict mode
- Prettier formatting (via ESLint)
- Functional components with React hooks
- Server Actions for data mutations
- Zod schemas for input validation
- Supabase RLS for data access control

## Security

If you discover a security vulnerability, please see [SECURITY.md](./SECURITY.md) for disclosure instructions.

## License

By contributing to Qofound, you agree that your contributions will be licensed under the Apache-2.0 license.
