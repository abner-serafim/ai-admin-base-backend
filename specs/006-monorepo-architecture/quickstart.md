# Quickstart Validation Guide: Monorepo Architecture & Contracts

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/006-monorepo-architecture/spec.md)

This guide details the validation workflow to verify the Monorepo architecture, Turborepo build pipeline, shared contracts package, and multi-service Docker Compose orchestration.

---

## 1. Prerequisites

- **Node.js**: `26.x` (or LTS >= 20.x)
- **pnpm**: `9.x+` (`corepack enable pnpm`)
- **Docker & Docker Compose**: v2.x+

---

## 2. Workspace Installation & Compilation

```bash
# Install all dependencies across workspaces
pnpm install

# Build the shared contracts package first
pnpm --filter @shared/contracts build

# Build all applications and packages with Turborepo
pnpm build
```

**Expected Outcome**:
- `packages/contracts/dist/` contains `index.js`, `index.mjs`, and `index.d.ts`.
- `turbo run build` completes with exit code 0 for all packages.

---

## 3. Running Unit and Contract Tests

```bash
# Run tests across all workspaces
pnpm test

# Or run tests specifically for api package
pnpm --filter @apps/api test
```

---

## 4. Multi-Service Container Orchestration

```bash
# Spin up MySQL, Redis, API, and Web containers
docker compose up -d

# Verify container health
docker compose ps
```

### Verification Checks:
1. **API Service**: `curl http://localhost:3001/api/v1/health` → Returns `200 OK` with `ApiSuccessResponse`.
2. **Admin Metadata Endpoint**: `curl http://localhost:3001/api/v1/admin/users/meta` → Returns `EntityMeta` structure.
3. **Web Frontend**: Open browser at `http://localhost:3000/admin/users` → Renders dynamic data table and form from metadata.
