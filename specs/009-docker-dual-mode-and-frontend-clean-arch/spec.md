# Feature Specification: Docker Dual-Mode, Environment Strategy & Frontend Clean Architecture

**Feature Branch**: `009-docker-dual-mode-and-frontend-clean-arch`

**Created**: 2026-08-30

**Status**: Draft

**Input**: Specification defined in `.spec/08-docker-and-frontend-structure.md`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Docker Dual-Mode Orchestration (Development Hot-Reload vs. Production Standalone) (Priority: P1) 🎯 MVP

As a fullstack developer, I want Docker development containers (`docker-compose.yml`) to automatically sync local code modifications with instant hot-reloading (via mounted volumes for `apps/api`, `apps/web`, and `packages/contracts`) without rebuilding images, while production environments (`docker-compose.prod.yml`) run immutable, multi-stage optimized standalone containers.

**Why this priority**: Eliminates slow rebuild cycles during development and guarantees reproducible, hardened production containers.

**Independent Test**:
- Modify a file in `apps/web` or `apps/api` in dev mode and verify instant hot-reload without executing `docker compose build`.
- Build and run `docker compose -f docker-compose.prod.yml up -d --build` and verify standalone binary execution with zero source volume mounts.

**Acceptance Scenarios**:

1. **Given** `docker-compose.yml` (dev mode), **When** spinning up services (`docker compose up -d`), **Then** `api` runs `pnpm --filter @apps/api start:dev` and `web` runs `pnpm --filter @apps/web dev` with source directories mounted and `node_modules`/`dist`/`.next` isolated via anonymous volumes.
2. **Given** `docker-compose.prod.yml` (prod mode), **When** spinning up services, **Then** `api` executes `node dist/src/main.js` and `web` executes `node apps/web/server.js` (Next.js standalone) targeting the `runner` multi-stage build.
3. **Given** both `apps/api/Dockerfile` and `apps/web/Dockerfile`, **When** inspected, **Then** both Dockerfiles contain discrete `development`, `builder`, and `runner` build targets.

---

### User Story 2 - Environment Variables Isolation & Scope Management (Priority: P2)

As a security-conscious engineer, I want a strict separation between server-only environment variables (such as `INTERNAL_API_URL` and `AUTH_COOKIE_NAME`) and browser-exposed variables (prefixed with `NEXT_PUBLIC_`), with comprehensive `.env.example` templates across workspaces.

**Why this priority**: Prevents security leaks of internal network endpoints and credentials into client-side bundles.

**Independent Test**: Verify that `apps/web/.env.example` and `apps/api/.env.example` document all required variables, and check browser runtime bundles to confirm no un-prefixed server variables leak into client JavaScript.

**Acceptance Scenarios**:

1. **Given** `apps/web/.env.example`, **When** reviewed, **Then** it defines `INTERNAL_API_URL`, `NEXT_PUBLIC_APP_URL`, `AUTH_COOKIE_NAME`, and `AUTH_COOKIE_SECURE`.
2. **Given** Next.js server-side runtime in the BFF, **When** executing requests to the API, **Then** it reads `INTERNAL_API_URL` (or falls back to `http://api:3000`) securely without exposing it to the browser.
3. **Given** client-side components, **When** compiled, **Then** only `NEXT_PUBLIC_*` variables are embedded into client JS bundles.

---

### User Story 3 - Clean Architecture Frontend Services & Modular Redux Store (Priority: P3)

As a frontend developer, I want all network communication and state management to follow Clean Architecture principles: no raw `fetch()` calls in UI components, all HTTP operations centralized in `src/services/` with a typed `HttpClient` / `bffClient`, and Redux state structured in isolated slices (`ui` and `adminTable`) with typed hooks.

**Why this priority**: Eliminates tightly coupled UI code, establishes standardized API error handling, and prevents monolithic Redux store bottlenecks.

**Independent Test**: Verify that `apps/web/src/services/` contains `HttpClient`, `bffClient`, `AuthService`, and `AdminService`, and that UI components (`LoginPage`, `DynamicDataTable`, `DynamicForm`) invoke services rather than raw `fetch()`.

**Acceptance Scenarios**:

1. **Given** `apps/web/src/services/http/http-client.ts`, **When** making API requests, **Then** it automatically sets `Content-Type`, unwraps payloads, and throws typed `ApiErrorResponse` on failure.
2. **Given** `AdminService` and `AuthService`, **When** invoked by admin components, **Then** they consume `bffClient` (`/api/proxy`) and return typed domain data (`EntityMeta`, record lists, auth responses).
3. **Given** `apps/web/src/store/`, **When** inspected, **Then** it exposes modular slices (`slices/ui/` and `slices/admin-table/`), typed hooks (`useAppSelector`, `useAppDispatch`), and no monolithic inline reducers.

---

### Edge Cases

- What happens when a developer modifies a shared contract in `packages/contracts` during dev mode? The development container must pick up the changed TypeScript contracts or rebuild the contracts package via workspace watcher.
- What happens if `INTERNAL_API_URL` is omitted in development? The BFF proxy must provide a fallback to `http://api:3000` (Docker internal) or `http://localhost:3001` (local development).
- How are batch selections and column visibility states isolated between different admin entities? The `adminTable` Redux slice manages entity-scoped state or resets table filters upon navigating to a different entity.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `apps/api/Dockerfile` MUST define multi-stage build targets: `base`, `development`, `builder`, and `runner`.
- **FR-002**: `apps/web/Dockerfile` MUST define multi-stage build targets: `base`, `development`, `builder`, and `runner`.
- **FR-003**: `docker-compose.yml` MUST configure development mode targeting `development` with volume mounts (`.:/app`) and anonymous volume exclusions (`node_modules`, `dist`, `.next`).
- **FR-004**: `docker-compose.prod.yml` MUST configure production mode targeting `runner` with environment files and no source volume mounts.
- **FR-005**: `apps/web/.env.example` MUST document `INTERNAL_API_URL`, `NEXT_PUBLIC_APP_URL`, `AUTH_COOKIE_NAME`, and `AUTH_COOKIE_SECURE`.
- **FR-006**: `apps/web/src/services/http/http-client.ts` MUST implement the generic `HttpClient` class and export the default `bffClient` instance pointing to `/api/proxy`.
- **FR-007**: `apps/web/src/services/admin/admin.service.ts` MUST implement `getMetadata`, `listRecords`, `createRecord`, and `updateRecord` methods.
- **FR-008**: `apps/web/src/services/auth/auth.service.ts` MUST implement `login`, `logout`, and `refreshToken` methods.
- **FR-009**: `apps/web/src/store/` MUST modularize Redux into `slices/ui/` and `slices/admin-table/` and export typed hooks `useAppSelector` and `useAppDispatch` from `hooks.ts`.
- **FR-010**: All UI components in `apps/web` (`LoginPage`, `DynamicDataTable`, `DynamicForm`, `AdminLayout`) MUST be refactored to use `src/services/` instead of raw `fetch()`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Modifying source code in `apps/web` or `apps/api` reflects in under 2 seconds in development Docker containers without executing `docker compose build`.
- **SC-002**: Production Docker images build cleanly without devDependencies and without source code volume mounts.
- **SC-003**: 0% raw `fetch()` calls in UI components within `apps/web/src/app/` and `apps/web/src/components/`.
- **SC-004**: 100% of monorepo package builds pass cleanly with `pnpm build`.

## Assumptions

- Docker Engine with Compose V2 is available on the development machine.
- Monorepo package filtering with `pnpm --filter` is supported in all container build stages.
