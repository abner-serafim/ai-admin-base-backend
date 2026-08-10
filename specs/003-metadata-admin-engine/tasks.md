# Tasks: Metadata-Driven Admin Engine

**Input**: Design documents from `/specs/003-metadata-admin-engine/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- File paths target `src/core/admin/` and `src/modules/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and core admin directory structure

- [x] T001 Create core admin module directory structure in `src/core/admin/` (`interfaces/`, `registry/`, `schemas/`, `repositories/`, `use-cases/`, `controllers/`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 Create `AdminEntityDefinition` and `AdminFieldMetadata` interfaces in `src/core/admin/interfaces/admin-entity.interface.ts`
- [x] T003 [P] Implement `AdminRegistryService` in `src/core/admin/registry/admin-registry.service.ts` to register and retrieve entity metadata definitions
- [x] T004 [P] Implement `ZodSchemaBuilder` in `src/core/admin/schemas/zod-schema-builder.ts` to dynamically generate Zod schemas for Create, Update (partial), and Output serialization
- [x] T005 Implement `GenericAdminRepository` in `src/core/admin/repositories/generic-admin.repository.ts` supporting Prisma dynamic delegate queries, pagination, column sorting, column filtering, and soft delete logic

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Dynamic Administrative CRUD Management (Priority: P1) 🎯 MVP

**Goal**: Provide automated CRUD operations (List, View by ID, Create, Update, Delete) for any registered entity definition

**Independent Test**: Register `CategoriaAdminMetadata` and perform full CRUD lifecycle via HTTP endpoints

### Implementation for User Story 1

- [x] T006 [P] [US1] Implement `AdminListUseCase` in `src/core/admin/use-cases/admin-list.use-case.ts` handling pagination, column sorting (`sortBy`, `sortOrder`), column filtering (`filter[col]`), and global search
- [x] T007 [P] [US1] Implement `AdminFindOneUseCase` in `src/core/admin/use-cases/admin-find-one.use-case.ts` for single record retrieval by ID
- [x] T008 [P] [US1] Implement `AdminCreateUseCase` in `src/core/admin/use-cases/admin-create.use-case.ts` executing dynamic Zod creation validation and Prisma persistence
- [x] T009 [P] [US1] Implement `AdminUpdateUseCase` in `src/core/admin/use-cases/admin-update.use-case.ts` executing dynamic Zod partial update validation and Prisma update
- [x] T010 [P] [US1] Implement `AdminDeleteUseCase` in `src/core/admin/use-cases/admin-delete.use-case.ts` supporting soft delete (`deletadoEm`, `inativo`) vs hard delete modes
- [x] T011 [US1] Implement `AdminGenericController` CRUD endpoints (`GET /:resource`, `GET /:resource/:id`, `POST /:resource`, `PATCH /:resource/:id`, `DELETE /:resource/:id`) in `src/core/admin/controllers/admin-generic.controller.ts`
- [x] T012 [US1] Create sample entity metadata definition `CategoriaAdminMetadata` in `src/modules/categorias/categoria.metadata.ts` and register in `AdminRegistryService`

**Checkpoint**: At this point, User Story 1 (Full CRUD Engine) should be fully functional and testable independently

---

## Phase 4: User Story 2 - Schema & Metadata Discovery for UI Rendering (Priority: P2)

**Goal**: Expose entity column configurations, field labels, types, and action capabilities to frontend clients

**Independent Test**: Query `GET /api/v1/admin/:resource/schema` and verify metadata JSON response

### Implementation for User Story 2

- [x] T013 [P] [US2] Implement `AdminSchemaUseCase` in `src/core/admin/use-cases/admin-schema.use-case.ts` to transform entity metadata into public schema discovery payload
- [x] T014 [US2] Expose `GET /api/v1/admin/:resource/schema` endpoint in `src/core/admin/controllers/admin-generic.controller.ts`

**Checkpoint**: At this point, User Stories 1 AND 2 work independently

---

## Phase 5: User Story 3 - Role-Based Granular Access Control & Input/Output Validation (Priority: P3)

**Goal**: Enforce Redis RBAC permissions and RFC 7807 Zod error details across all admin operations

**Independent Test**: Attempt unauthorized operations or invalid mutation payloads to verify 403 Forbidden and 400 Bad Request error responses

### Implementation for User Story 3

- [x] T015 [P] [US3] Integrate `RbacGuard` and `@Permissions()` dynamic prefix checking on `AdminGenericController` routes in `src/core/admin/controllers/admin-generic.controller.ts`
- [x] T016 [US3] Ensure Zod validation errors format correctly as RFC 7807 problem details in `src/core/interceptors/http-exception.filter.ts`

**Checkpoint**: All user stories functional and secured

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Module assembly, automated testing, and validation

- [x] T017 [P] Create `AdminModule` in `src/core/admin/admin.module.ts` and import into `src/app.module.ts`
- [x] T018 [P] Write unit tests for `ZodSchemaBuilder` and Admin Use Cases in `src/core/admin/schemas/zod-schema-builder.spec.ts` and `src/core/admin/use-cases/admin-crud.spec.ts`
- [x] T019 [P] Write E2E integration test suite in `test/admin-engine.e2e-spec.ts`
- [x] T020 Run end-to-end quickstart validation scenarios defined in `specs/003-metadata-admin-engine/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User Story 1 (P1) → User Story 2 (P2) → User Story 3 (P3)
- **Polish (Phase 6)**: Depends on all user stories being complete

### Parallel Opportunities

- Foundational tasks T003, T004 can run in parallel.
- User Story 1 Use Cases (T006, T007, T008, T009, T0010) can be implemented in parallel.
- User Story 2 Use Case (T013) can run in parallel with US1 controllers.
- Unit and E2E test tasks (T017, T018, T019) can run in parallel during Polish phase.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002 - T005)
3. Complete Phase 3: User Story 1 (T006 - T012)
4. **STOP and VALIDATE**: Test CRUD lifecycle independently via HTTP
