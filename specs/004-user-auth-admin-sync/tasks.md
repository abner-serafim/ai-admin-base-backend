# Tasks: User Auth, Session & Admin Engine Integration

**Input**: Design documents from `/specs/004-user-auth-admin-sync/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- File paths target `src/`, `prisma/`, and `test/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Database schema expansion for user sessions

- [x] T001 Update Prisma schema `prisma/schema/usuarios.prisma` to add `UsuarioSession` model (`usuario_sessoes`)
- [x] T002 Generate Prisma Client (`npx prisma generate`) and create database migration for `usuario_sessoes`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Security services and database seeding required by all authentication and admin features

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Implement `Argon2HasherService` in `src/core/security/argon2-hasher.service.ts` for password hashing and verification
- [x] T004 Implement `JwtAuthGuard` in `src/core/security/jwt-auth.guard.ts` for validating Bearer tokens
- [x] T005 Create database seeding script `prisma/seed.ts` (populating Admin User id:1, Administrador Profile id:1, UsuarioPerfil, and loading permissions set into Redis `user:1:permissions`)

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Authentication & Session Audit Lifecycle (Priority: P1) 🎯 MVP

**Goal**: Provide login, token refresh, logout, and session audit tracking in `usuario_sessoes`

**Independent Test**: Invoke `/api/v1/auth/login` with "admin"/"admin", verify session creation in `usuario_sessoes`, test refresh token and logout

### Implementation for User Story 1

- [x] T006 [P] [US1] Implement `LoginUseCase` in `src/modules/auth/use-cases/login.use-case.ts` verifying Argon2id password, issuing JWT tokens, creating `usuario_sessoes` audit record, and caching permissions in Redis
- [x] T007 [P] [US1] Implement `RefreshTokenUseCase` in `src/modules/auth/use-cases/refresh-token.use-case.ts` renewing tokens for active sessions
- [x] T008 [P] [US1] Implement `LogoutUseCase` in `src/modules/auth/use-cases/logout.use-case.ts` invalidating session records in `usuario_sessoes` and clearing Redis permission cache
- [x] T009 [US1] Implement `AuthController` endpoints (`POST /api/v1/auth/login`, `POST /api/v1/auth/refresh_token`, `POST /api/v1/auth/logout`) in `src/modules/auth/controllers/auth.controller.ts`
- [x] T010 [US1] Create `AuthModule` in `src/modules/auth/auth.module.ts` and import into `src/app.module.ts`

**Checkpoint**: User Story 1 (Authentication & Session Audit) should be fully functional and testable independently

---

## Phase 4: User Story 2 - User & Profile Management via Admin Engine with Profile Sync (Priority: P2)

**Goal**: Expose `Usuario` and `Perfil` in Admin Engine with automatic `usuario_perfil` junction syncing on `perfis: number[]`

**Independent Test**: Send `POST /api/v1/admin/usuarios` with `perfis: [1]` and verify `usuario_perfil` junction entries are created and synced to Redis

### Implementation for User Story 2

- [x] T011 [P] [US2] Create `UsuarioAdminMetadata` in `src/modules/usuarios/usuario.metadata.ts` and `PerfilAdminMetadata` in `src/modules/perfis/perfil.metadata.ts`
- [x] T012 [US2] Extend `GenericAdminRepository` in `src/core/admin/repositories/generic-admin.repository.ts` to detect `perfis` array on `Usuario` mutations, automatically updating `usuario_perfil` and refreshing Redis permissions
- [x] T013 [US2] Register `UsuarioAdminMetadata` and `PerfilAdminMetadata` in `AdminRegistryService` inside `src/core/admin/admin.module.ts`

**Checkpoint**: At this point, User Stories 1 AND 2 work independently

---

## Phase 5: User Story 3 - JWT Protection & Real-Time Redis Permission Enforcement (Priority: P3)

**Goal**: Lock all Admin Engine routes with `JwtAuthGuard` and enforce Redis RBAC permissions

**Independent Test**: Request `/api/v1/admin/usuarios` without JWT (401 Unauthorized) or without `USUARIO:list` permission in Redis (403 Forbidden)

### Implementation for User Story 3

- [x] T014 [P] [US3] Attach `JwtAuthGuard` to `AdminGenericController` in `src/core/admin/controllers/admin-generic.controller.ts` so all `/api/v1/admin/*` endpoints require valid JWT authentication
- [x] T015 [US3] Ensure `RbacGuard` retrieves `user.userId` or `user.sub` from the validated JWT payload and verifies permissions in Redis in real time

**Checkpoint**: All user stories functional and secured

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Testing and end-to-end validation

- [x] T016 [P] Write unit tests for Auth Use Cases and Junction Sync in `src/modules/auth/use-cases/login.use-case.spec.ts` and `src/core/admin/repositories/generic-admin.repository.spec.ts`
- [x] T017 [P] Write E2E integration test suite in `test/auth-admin-sync.e2e-spec.ts`
- [x] T018 Run quickstart end-to-end validation scenarios defined in `specs/004-user-auth-admin-sync/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User Story 1 (P1) → User Story 2 (P2) → User Story 3 (P3)
- **Polish (Phase 6)**: Depends on all user stories being complete

### Parallel Opportunities

- Auth Use Cases T006, T007, T008 can run in parallel.
- Admin Metadatas T011 can run in parallel with Auth Controller T009.
- Unit and E2E test tasks (T016, T017) can run in parallel during Polish phase.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001 - T002)
2. Complete Phase 2: Foundational (T003 - T005)
3. Complete Phase 3: User Story 1 (T006 - T010)
4. **STOP and VALIDATE**: Test Login, Refresh Token, and Logout via HTTP
