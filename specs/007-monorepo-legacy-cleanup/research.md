# Technical Research: Monorepo Legacy Files Cleanup

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/007-monorepo-legacy-cleanup/spec.md)
**Status**: Completed

## 1. Safety Audit of Root Files vs. `apps/api`

### Verification
- `apps/api/src/`: Contains all backend controllers, use cases, core interceptors, and modules.
- `apps/api/prisma/`: Contains `schema/` (`schema.prisma`, `usuarios.prisma`) and `seed.ts`.
- `apps/api/test/`: Contains all integration/e2e test suites.
- `apps/api/Dockerfile`: Multi-stage Dockerfile designed for the monorepo workspace.
- `apps/web/Dockerfile`: Multi-stage standalone Dockerfile for Next.js web application.
- `apps/api/tsconfig.json`: Full NestJS/TypeScript compilation configuration with `@core/*`, `@modules/*`, and `@config/*` paths.
- `apps/api/vitest.config.ts` & `apps/api/vitest.config.e2e.ts`: Vitest runners configured for the API package.

### Decision
Safe to permanently remove root-level:
- `src/`
- `prisma/`
- `test/`
- `dist/`
- `Dockerfile`
- `package-lock.json`
- `vitest.config.ts`
- `vitest.config.e2e.ts`
- `tsconfig.json` (root level)

---

## 2. Lockfile & Package Management Audit

### Decision
Preserve only `pnpm-lock.yaml` and `pnpm-workspace.yaml`. Remove `package-lock.json` completely.

### Rationale
- Monorepo strictly uses `pnpm@9.x` with Turborepo 2.x.
- Keeping `package-lock.json` causes confusion and IDE warnings about conflicting package managers.

---

## 3. Post-Cleanup Validation Strategy

### Decision
Execute:
1. `pnpm install` to ensure workspace node_modules consistency.
2. `pnpm build` across all packages (`@shared/contracts`, `@apps/api`, `@apps/web`).
3. `pnpm --filter @apps/api test` to confirm test suite green.
