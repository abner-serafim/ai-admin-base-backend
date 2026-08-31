# Technical Research: Docker Dual-Mode & Frontend Clean Architecture

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/009-docker-dual-mode-and-frontend-clean-arch/spec.md)
**Status**: Completed

## 1. Multi-Stage Dockerfile Strategy

### API Dockerfile (`apps/api/Dockerfile`)
- **Stage `base`**: Node.js 24 Alpine with OpenSSL, libc6-compat, and Corepack enabled.
- **Stage `development`**: Installs dependencies, runs `prisma generate`, and prepares for live watcher commands (`pnpm --filter @apps/api start:dev`).
- **Stage `builder`**: Builds `@shared/contracts`, generates Prisma client, and compiles NestJS (`pnpm --filter @apps/api build`).
- **Stage `runner`**: Minimal production runtime copying compiled `dist/` and production `node_modules`.

### Web Dockerfile (`apps/web/Dockerfile`)
- **Stage `base`**: Node.js 24 Alpine with Corepack enabled.
- **Stage `development`**: Installs dependencies, builds contracts, and prepares for Next.js dev server (`pnpm --filter @apps/web dev`).
- **Stage `builder`**: Builds `@shared/contracts` and Next.js standalone bundle (`pnpm --filter @apps/web build`).
- **Stage `runner`**: Minimal production runtime running `node apps/web/server.js` with copied `.next/standalone`, `.next/static`, and `public`.

---

## 2. Docker Compose Dev vs. Prod Separation

### Development (`docker-compose.yml`)
- `api` service targets `development`, runs `pnpm --filter @apps/api start:dev`.
- `web` service targets `development`, runs `pnpm --filter @apps/web dev`.
- Source code mounted via `.:/app`.
- Isolated anonymous volumes for `node_modules`, `dist`, and `.next` prevent host/container collisions.

### Production (`docker-compose.prod.yml`)
- Services target `runner`, run compiled artifacts.
- No source code volume mounts.
- Production environment configurations sourced from `.env.production` files.

---

## 3. Frontend Clean Architecture (`apps/web/src/services/`)

### HTTP Client Wrapper (`src/services/http/http-client.ts`)
- Generic wrapper around native `fetch()`.
- Automatically injects `Content-Type: application/json`.
- Validates response envelope (`success: true`) and throws typed `ApiErrorResponse` on failure.
- Default instance `bffClient` points to `/api/proxy`.

### Domain Services
- `src/services/auth/auth.service.ts`: Exposes `login(credentials)`, `logout()`, and `refreshToken()`.
- `src/services/admin/admin.service.ts`: Exposes `getMetadata(entity)`, `listRecords(entity, queryParams)`, `createRecord(entity, payload)`, and `updateRecord(entity, id, payload)`.

---

## 4. Redux Store Modularization (`apps/web/src/store/`)

### Slices Separation
- `src/store/slices/ui/`: Manages UI state (`sidebarOpen`, `drawerOpen`, `activeEntity`, `user`).
- `src/store/slices/admin-table/`: Manages table UI state (`selectedRowIds`, `visibleColumns`, `activeFilters`).
- `src/store/hooks.ts`: Exports typed `useAppDispatch` and `useAppSelector`.
