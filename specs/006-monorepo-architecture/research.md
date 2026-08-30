# Technical Research: Monorepo Architecture & Shared Contracts Workspace

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/006-monorepo-architecture/spec.md)
**Status**: Completed

## 1. Monorepo Package Manager & Workspace Engine

### Decision
Adopt **pnpm workspaces** (`pnpm@9.x`) with root `pnpm-workspace.yaml` managing `apps/*` and `packages/*`.

### Rationale
- Content-addressable storage saves disk space and drastically speeds up installations across multi-package projects.
- Strict workspace protocol (`workspace:*`) prevents accidental phantom dependency leakage.
- Direct symlinking enables live cross-package hot-reloading during development.

### Alternatives Considered
- **npm workspaces / yarn workspaces**: Slower installation times, loose dependency resolution allowing phantom dependencies, higher disk overhead.
- **Nx**: More complex configuration and opinionated generator ecosystem than Turborepo for this scale.

---

## 2. Pipeline Build Orchestrator

### Decision
Adopt **Turborepo 2.x** with root `turbo.json`.

### Rationale
- Zero-config task pipeline with topological dependency graph (`dependsOn: ["^build"]`).
- Fast local hashing and file-system artifact caching (`.next/**`, `dist/**`).
- Seamless parallel execution of `dev`, `build`, `test`, and `lint` scripts.

### Alternatives Considered
- **Lerna**: Heavier, legacy setup; Turborepo offers cleaner task pipelines and superior performance.
- **Custom Bash scripts**: Lacks task dependency graphs, output hashing, and caching mechanisms.

---

## 3. Shared Contracts Package (`@shared/contracts`)

### Decision
Implement `packages/contracts` as a dedicated buildable package using **tsup** to bundle TypeScript into Dual ESM (`dist/index.mjs`) + CommonJS (`dist/index.js`) + Type Declarations (`dist/index.d.ts`), using **Zod** as the schema validation engine.

### Rationale
- Fastify/NestJS (Node CJS/ESM) and Next.js (ESM / Webpack / Turbopack) require compatible dual-format artifacts with accurate `.d.ts` types.
- Zod enables runtime parsing of incoming payloads and synchronous derivation of TypeScript static types (`z.infer<typeof Schema>`).
- Centralizing `ApiSuccessResponse`, `ApiErrorResponse` (RFC 7807), and metadata definitions (`EntityMeta`, `FieldMeta`) eliminates duplicate code and API contract drift.

### Alternatives Considered
- **Direct TS source imports (without build step)**: Causes compilation conflicts between NestJS `tsc` and Next.js SWC/Webpack.
- **TypeBox / Yup**: TypeBox is Fastify-native but Zod provides broader ecosystem compatibility across NestJS DTOs and React frontend forms (React Hook Form / Zod resolver).

---

## 4. Frontend State & BFF Architecture (`apps/web`)

### Decision
Implement Next.js (App Router) with:
1. **BFF Proxy Gateway**: Server route `app/api/proxy/[...path]/route.ts` that intercepts client requests, attaches HTTP-only JWT cookies, and forwards calls to the backend API (`http://api:3000/api/v1`).
2. **Dual-State Engine**:
   - **TanStack Query (React Query)**: Server state management, metadata caching, query invalidation, and pagination.
   - **Redux Toolkit**: Client UI state (sidebar, drawer, dialogs, theme).
3. **Dynamic Metadata Renderer**: Administrative page `/admin/[entity]/page.tsx` that fetches `EntityMeta` and dynamically instantiates data grids (`DynamicDataTable`) and forms (`DynamicForm`).

### Rationale
- Storing JWT tokens in `httpOnly` cookies accessed only by the Next.js server prevents XSS-based token theft.
- Metadata-driven UI allows deploying full administrative CRUD modules without frontend code changes.

### Alternatives Considered
- **Direct client-to-API calls with localStorage tokens**: Vulnerable to XSS token exfiltration; requires CORS configuration on the backend API.
- **Single monolithic Redux state for everything**: High boilerplate for async caching, background refetching, and pagination compared to TanStack Query.

---

## 5. Multi-Service Container Orchestration

### Decision
Configure root `docker-compose.yml` and `docker-compose.prod.yml` orchestrating MySQL 8.0/9.x, Redis 7/8.x, `apps/api`, and `apps/web`.

### Rationale
- Guarantees isolated networking (`http://api:3000` accessible to Web inside the container network).
- Reproducible environment across local development and production deployments.
