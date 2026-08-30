# Tasks: Monorepo Architecture & Shared Contracts Workspace

**Input**: Design documents from `specs/006-monorepo-architecture/`
**Prerequisites**: [plan.md](file:///home/links/dev/admin/base/specs/006-monorepo-architecture/plan.md), [spec.md](file:///home/links/dev/admin/base/specs/006-monorepo-architecture/spec.md), [data-model.md](file:///home/links/dev/admin/base/specs/006-monorepo-architecture/data-model.md), [contracts/api-contracts.md](file:///home/links/dev/admin/base/specs/006-monorepo-architecture/contracts/api-contracts.md), [quickstart.md](file:///home/links/dev/admin/base/specs/006-monorepo-architecture/quickstart.md)

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user stories (US1, US2, US3, US4) from spec.md

---

## Phase 1: Setup (Workspace & Pipeline Tooling)

**Purpose**: Monorepo workspace configuration and task orchestration setup.

- [x] T001 Configure pnpm workspace packages in `pnpm-workspace.yaml`
- [x] T002 [P] Configure Turborepo pipeline tasks, dependencies, and caching in `turbo.json`
- [x] T003 [P] Setup root `package.json` with scripts (`dev`, `build`, `test`, `lint`, `clean`, `docker:up`, `docker:down`, `db:migrate`)
- [x] T004 [P] Update `.gitignore` and `.dockerignore` for workspace build artifacts (`.turbo`, `dist`, `.next`)

---

## Phase 2: Foundational (Shared Contracts Infrastructure)

**Purpose**: Base infrastructure for `@shared/contracts` package before entity and app integration.

**⚠️ CRITICAL**: Must be completed before implementing specific entity schemas or application bindings.

- [x] T005 Initialize `packages/contracts/package.json` with Zod, tsup, and TypeScript configuration
- [x] T006 [P] Configure TypeScript compiler settings in `packages/contracts/tsconfig.json`
- [x] T007 [P] Implement standardized REST success response envelope in `packages/contracts/src/common/envelope.ts`
- [x] T008 [P] Implement RFC 7807 problem details error response in `packages/contracts/src/common/rfc7807.ts`
- [x] T009 [P] Implement pagination request and metadata types in `packages/contracts/src/common/pagination.ts`
- [x] T010 Configure main barrel exports in `packages/contracts/src/index.ts` and verify build with tsup

**Checkpoint**: Foundation ready - `@shared/contracts` compiles cleanly into ESM, CJS, and `.d.ts`.

---

## Phase 3: User Story 1 - Shared Contracts as Single Source of Truth (Priority: P1) 🎯 MVP

**Goal**: Establish `@shared/contracts` as the Single Source of Truth (SSOT) providing shared Zod validation schemas, TypeScript interfaces, and dynamic admin metadata.

**Independent Test**: Build `@shared/contracts` via `pnpm --filter @shared/contracts build` and verify that `dist/index.d.ts`, `dist/index.js`, and `dist/index.mjs` contain complete types and runtime validation schemas.

- [x] T011 [P] [US1] Define administrative field and entity metadata types (`FieldMeta`, `EntityMeta`, `FieldType`) in `packages/contracts/src/metadata/admin.ts`
- [x] T012 [P] [US1] Define User Zod schema and DTO types in `packages/contracts/src/entities/user.ts`
- [x] T013 [P] [US1] Define Profile Zod schema and DTO types in `packages/contracts/src/entities/profile.ts`
- [x] T014 [US1] Export metadata and entity schemas in `packages/contracts/src/index.ts`
- [x] T015 [US1] Compile `@shared/contracts` and verify TypeScript declaration exports in `packages/contracts/dist/`

**Checkpoint**: User Story 1 complete. Shared contracts package is published locally within the workspace.

---

## Phase 4: User Story 2 - Monorepo Workspace & Orchestration Pipeline (Priority: P2)

**Goal**: Relocate backend service to `apps/api`, wire dependency to `@shared/contracts`, and integrate Turborepo build/test pipelines.

**Independent Test**: Run `pnpm build` and `pnpm --filter @apps/api test` to verify that `@apps/api` builds successfully using `@shared/contracts`.

- [x] T016 [US2] Structure backend application into `apps/api/package.json` referencing `@shared/contracts: workspace:*`
- [x] T017 [P] [US2] Configure `apps/api/tsconfig.json` with workspace package paths
- [x] T018 [US2] Update NestJS envelope interceptor in `apps/api/src/core/interceptors/transform.interceptor.ts` using `ApiSuccessResponse` from `@shared/contracts`
- [x] T019 [US2] Update NestJS exception filter in `apps/api/src/core/filters/http-exception.filter.ts` using `ApiErrorResponse` from `@shared/contracts`
- [x] T020 [US2] Update `AdminService` in `apps/api/src/modules/admin/admin.service.ts` to consume `EntityMeta` and `FieldMeta` for dynamic Prisma queries
- [x] T021 [US2] Verify backend unit tests and workspace compilation via `pnpm --filter @apps/api test` and `turbo run build`

**Checkpoint**: User Story 2 complete. Backend API is isolated in `apps/api` and fully typed via `@shared/contracts`.

---

## Phase 5: User Story 3 - Dynamic Admin Frontend & BFF Proxy Integration (Priority: P3)

**Goal**: Setup Next.js App Router in `apps/web` with BFF proxy gateway, dual-state management, and dynamic metadata-driven UI rendering.

**Independent Test**: Navigate to `/admin/[entity]` in the web app, verifying that BFF proxy attaches session cookies and the dynamic data table/form renders from backend metadata.

- [x] T022 [US3] Initialize Next.js project in `apps/web/package.json` with `@shared/contracts: workspace:*`, `@tanstack/react-query`, `@reduxjs/toolkit`, and Tailwind/Shadcn dependencies
- [x] T023 [P] [US3] Configure `apps/web/tsconfig.json`, `apps/web/next.config.js`, and `apps/web/tailwind.config.js`
- [x] T024 [P] [US3] Implement BFF proxy route in `apps/web/src/app/api/proxy/[...path]/route.ts` attaching HTTP-only JWT cookies to internal backend calls
- [x] T025 [P] [US3] Setup TanStack Query provider in `apps/web/src/app/providers.tsx` and Redux store in `apps/web/src/store/index.ts`
- [x] T026 [US3] Implement dynamic data table component `DynamicDataTable` in `apps/web/src/components/admin/dynamic-data-table.tsx`
- [x] T027 [US3] Implement dynamic form component `DynamicForm` in `apps/web/src/components/admin/dynamic-form.tsx`
- [x] T028 [US3] Implement dynamic admin entity page in `apps/web/src/app/(admin)/admin/[entity]/page.tsx` querying `/api/proxy/admin/[entity]/meta`

**Checkpoint**: User Story 3 complete. Dynamic admin frontend automatically renders interfaces for any registered entity.

---

## Phase 6: User Story 4 - Multi-App Containerized Orchestration (Priority: P4)

**Goal**: Unify multi-service container orchestration in Docker Compose for MySQL, Redis, API, and Web.

**Independent Test**: Execute `docker compose up -d` from repo root and verify that all containers start healthy and communicate via internal networking.

- [x] T029 [P] [US4] Create containerized build file in `apps/api/Dockerfile` supporting workspace multi-stage builds
- [x] T030 [P] [US4] Create containerized build file in `apps/web/Dockerfile` with Next.js standalone build
- [x] T031 [US4] Update development orchestration in `docker-compose.yml` uniting MySQL, Redis, API, and Web
- [x] T032 [US4] Update production orchestration in `docker-compose.prod.yml`

**Checkpoint**: User Story 4 complete. Entire monorepo stack boots reproducibly with a single Docker Compose command.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Documentation updates, agent guidelines, and full validation.

- [x] T033 [P] Update `AGENTS.md` with monorepo execution rules and package filtering guidelines
- [x] T034 [P] Update root `README.md` with monorepo topology, Turborepo commands, and contracts workflow
- [x] T035 [P] Update living documentation in `docs/index.md` and `docs/core/`
- [x] T036 Execute complete validation checklist per `specs/006-monorepo-architecture/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
1. **Setup (Phase 1)**: No dependencies — starts immediately.
2. **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories.
3. **User Story 1 (Phase 3 - P1)**: Depends on Foundational completion.
4. **User Story 2 (Phase 4 - P2)**: Depends on User Story 1 (`@shared/contracts` build artifacts).
5. **User Story 3 (Phase 5 - P3)**: Depends on User Story 1 & 2 (`@shared/contracts` + backend admin metadata endpoint).
6. **User Story 4 (Phase 6 - P4)**: Depends on User Story 2 & 3 (Dockerfiles for API and Web).
7. **Polish (Phase 7)**: Depends on all user stories being complete.

---

## Implementation Strategy

### MVP Scope (User Story 1 Only)
1. Complete Phase 1: Setup (`pnpm-workspace.yaml`, `turbo.json`, root `package.json`)
2. Complete Phase 2: Foundational (`packages/contracts` setup and common envelopes)
3. Complete Phase 3: User Story 1 (`FieldMeta`, `EntityMeta`, User/Profile Zod schemas)
4. Validate contracts compilation with `pnpm --filter @shared/contracts build`

### Incremental Delivery Path
- **Increment 1 (MVP)**: `@shared/contracts` compiles and exports Zod schemas and TypeScript types.
- **Increment 2**: Backend (`apps/api`) migrated into workspace, consuming `@shared/contracts`.
- **Increment 3**: Frontend (`apps/web`) running with BFF proxy and dynamic admin rendering.
- **Increment 4**: Unified Docker Compose orchestration spinning up all services.
