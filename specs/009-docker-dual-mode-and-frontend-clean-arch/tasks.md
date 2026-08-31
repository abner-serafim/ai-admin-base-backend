# Tasks: Docker Dual-Mode, .ENV Strategy & Frontend Clean Architecture

**Input**: Design documents from `specs/009-docker-dual-mode-and-frontend-clean-arch/`
**Prerequisites**: [plan.md](file:///home/links/dev/admin/base/specs/009-docker-dual-mode-and-frontend-clean-arch/plan.md), [spec.md](file:///home/links/dev/admin/base/specs/009-docker-dual-mode-and-frontend-clean-arch/spec.md), [data-model.md](file:///home/links/dev/admin/base/specs/009-docker-dual-mode-and-frontend-clean-arch/data-model.md), [quickstart.md](file:///home/links/dev/admin/base/specs/009-docker-dual-mode-and-frontend-clean-arch/quickstart.md)

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user stories (US1, US2, US3) from spec.md

---

## Phase 1: Setup & Environment Documentation

**Purpose**: Document environment variables across workspaces with clear scope separation.

- [x] T001 [P] Create `apps/web/.env.example` documenting `INTERNAL_API_URL`, `NEXT_PUBLIC_APP_URL`, `AUTH_COOKIE_NAME`, and `AUTH_COOKIE_SECURE`
- [x] T002 [P] Create `apps/api/.env.example` documenting backend database, redis, and auth variables

---

## Phase 2: User Story 1 - Docker Dual-Mode Orchestration (Priority: P1) 🎯 MVP

**Goal**: Deliver multi-stage Dockerfiles and Dual-Mode Compose files (Development Hot-Reload vs. Production Standalone).

**Independent Test**: Spin up `docker-compose.yml` in dev mode, edit a component/controller, and verify instant hot-reload without `docker compose build`.

- [x] T003 [US1] Update `apps/api/Dockerfile` with multi-stage build targets: `base`, `development`, `builder`, and `runner`
- [x] T004 [US1] Update `apps/web/Dockerfile` with multi-stage build targets: `base`, `development`, `builder`, and `runner`
- [x] T005 [US1] Update `docker-compose.yml` for development mode (targets `development`, runs live watchers `start:dev` / `dev`, mounts `.:/app` with anonymous volume exclusions for `node_modules`, `dist`, `.next`)
- [x] T006 [US1] Update `docker-compose.prod.yml` for production mode (targets `runner`, uses `env_file`, executes standalone binaries with zero code volume mounts)

**Checkpoint**: Dev containers hot-reload on file change; Prod containers execute minimal standalone images.

---

## Phase 3: User Story 2 - Frontend Clean Architecture Services Layer (Priority: P2)

**Goal**: Centralize all HTTP network communication in a typed services layer (`apps/web/src/services/`).

**Independent Test**: Invoke `AdminService` and `AuthService` methods to verify automatic envelope unwrapping and typed error handling.

- [x] T007 [US2] Implement generic `HttpClient` class and export default `bffClient` in `apps/web/src/services/http/http-client.ts`
- [x] T008 [US2] Implement `AuthService` in `apps/web/src/services/auth/auth.service.ts` and `auth.types.ts`
- [x] T009 [US2] Implement `AdminService` in `apps/web/src/services/admin/admin.service.ts` and `admin.types.ts`

**Checkpoint**: Services layer is available for all domain and administrative API operations.

---

## Phase 4: User Story 3 - Modular Redux Store & UI Component Refactor (Priority: P3)

**Goal**: Modularize Redux state into dedicated slices, export typed hooks, and refactor all UI components to eliminate raw `fetch()` calls.

**Independent Test**: Search the entire `apps/web/src/app` and `apps/web/src/components` trees to ensure 0% raw `fetch()` calls remain.

- [x] T010 [US3] Implement UI slice in `apps/web/src/store/slices/ui/ui.slice.ts` and `ui.types.ts`
- [x] T011 [US3] Implement AdminTable slice in `apps/web/src/store/slices/admin-table/admin-table.slice.ts` and `admin-table.types.ts`
- [x] T012 [US3] Configure modular root store in `apps/web/src/store/index.ts` and export typed hooks (`useAppDispatch`, `useAppSelector`) in `apps/web/src/store/hooks.ts`
- [x] T013 [US3] Refactor `LoginPage` (`apps/web/src/app/(auth)/login/page.tsx`) to use `AuthService`
- [x] T014 [US3] Refactor `AdminLayout` (`apps/web/src/app/(admin)/layout.tsx`) to use `AuthService`
- [x] T015 [US3] Refactor `DynamicDataTable` (`apps/web/src/components/admin/dynamic-data-table.tsx`) to use `AdminService` and typed Redux hooks
- [x] T016 [US3] Refactor `DynamicForm` (`apps/web/src/components/admin/dynamic-form.tsx`) to use `AdminService`
- [x] T017 [US3] Refactor dynamic entity page (`apps/web/src/app/(admin)/admin/[entity]/page.tsx`) to use `AdminService`

**Checkpoint**: 100% of UI components consume `src/services/` and use modular Redux state.

---

## Phase 5: Polish & Validation

**Purpose**: Validate monorepo compilation, code audit, and container health.

- [x] T018 [P] Compile all workspace packages via `pnpm build`
- [x] T019 Audit `apps/web` to confirm 0 raw `fetch()` calls in components or pages
- [x] T020 Validate Docker dev stack and production build per `specs/009-docker-dual-mode-and-frontend-clean-arch/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
1. **Setup (Phase 1)**: Documentation and environment templates.
2. **User Story 1 (Phase 2 - P1)**: Multi-stage Dockerfiles and Compose files.
3. **User Story 2 (Phase 3 - P2)**: Services layer (`HttpClient`, `AuthService`, `AdminService`).
4. **User Story 3 (Phase 4 - P3)**: Modular Redux slices and UI component refactor.
5. **Polish (Phase 5)**: Monorepo build and verification.

---

## Implementation Strategy

### MVP Scope (User Story 1 + User Story 2)
1. Configure Docker multi-stage targets in `apps/api/Dockerfile` and `apps/web/Dockerfile`.
2. Update `docker-compose.yml` (dev) and `docker-compose.prod.yml` (prod).
3. Implement `src/services/` layer.
4. Modularize `src/store/` and refactor UI components.
