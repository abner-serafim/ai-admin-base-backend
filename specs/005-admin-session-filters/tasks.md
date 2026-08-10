# Tasks: Admin Session Filter & State Management

**Input**: Design documents from `/specs/005-admin-session-filters/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- File paths target `src/core/admin/` and `test/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Interface and DTO definition for session filter states

- [x] T001 Define `AdminSessionState` interface and `SaveSessionDto` schema in `src/core/admin/interfaces/admin-session.interface.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core Redis session service required by all session filter features

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 Implement `AdminSessionService` in `src/core/admin/services/admin-session.service.ts` managing Redis double-scoped keys `admin:session:{resource}:{sessionId}` for save, get, delete, and 24h TTL expiration

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Session-Based Listing State Retention (Priority: P1) 🎯 MVP

**Goal**: Automatically store and re-apply active query/filter/sort parameters from Redis on `GET /api/v1/admin/:resource?session=XYZ`

**Independent Test**: Perform `GET /api/v1/admin/usuarios?session=sess-1&filter[inativo]=false`, then call `GET /api/v1/admin/usuarios?session=sess-1` with 0 URL filters; verify filters are re-applied from Redis

### Implementation for User Story 1

- [x] T003 [P] [US1] Update `AdminListUseCase` in `src/core/admin/use-cases/admin-list.use-case.ts` to check `session` parameter, retrieve/merge session state from `AdminSessionService`, validate filter keys against entity metadata, and re-persist merged state
- [x] T004 [US1] Update `AdminGenericController` in `src/core/admin/controllers/admin-generic.controller.ts` to capture `query.session` and pass to `AdminListUseCase`

**Checkpoint**: User Story 1 (Listing Session Filter Retention) should be fully functional and testable independently

---

## Phase 4: User Story 2 - Dedicated Endpoint to Save & Read Session Filter State via JSON Body (Priority: P2)

**Goal**: Expose `POST /api/v1/admin/:resource/session` and `GET /api/v1/admin/:resource/session`

**Independent Test**: Send `POST /api/v1/admin/usuarios/session` with `{ "session": "s-100", "filter": { "inativo": false } }` and retrieve via `GET /api/v1/admin/usuarios/session?session=s-100`

### Implementation for User Story 2

- [x] T005 [P] [US2] Implement `AdminSessionSaveUseCase` in `src/core/admin/use-cases/admin-session-save.use-case.ts` and `AdminSessionGetUseCase` in `src/core/admin/use-cases/admin-session-get.use-case.ts`
- [x] T006 [US2] Expose `POST /api/v1/admin/:resource/session` and `GET /api/v1/admin/:resource/session` routes in `src/core/admin/controllers/admin-generic.controller.ts`

**Checkpoint**: At this point, User Stories 1 AND 2 work independently

---

## Phase 5: User Story 3 - Session Reset & TTL Management (Priority: P3)

**Goal**: Expose `DELETE /api/v1/admin/:resource/session?session=XYZ` to clear session state from Redis

**Independent Test**: Call `DELETE /api/v1/admin/usuarios/session?session=s-100` and verify key `admin:session:usuarios:s-100` is removed from Redis

### Implementation for User Story 3

- [x] T007 [P] [US3] Implement `AdminSessionDeleteUseCase` in `src/core/admin/use-cases/admin-session-delete.use-case.ts`
- [x] T008 [US3] Expose `DELETE /api/v1/admin/:resource/session` route in `src/core/admin/controllers/admin-generic.controller.ts`

**Checkpoint**: All user stories functional and secured

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Module assembly, automated testing, and validation

- [x] T009 [P] Register `AdminSessionService` and session use cases in `src/core/admin/admin.module.ts`
- [x] T010 [P] Write unit tests for `AdminSessionService` in `src/core/admin/services/admin-session.service.spec.ts`
- [x] T011 [P] Write E2E integration tests in `test/admin-session-filters.e2e-spec.ts`
- [x] T012 Run quickstart end-to-end validation scenarios defined in `specs/005-admin-session-filters/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User Story 1 (P1) → User Story 2 (P2) → User Story 3 (P3)
- **Polish (Phase 6)**: Depends on all user stories being complete

### Parallel Opportunities

- Use Cases T005, T007 can run in parallel.
- Unit and E2E test tasks (T010, T011) can run in parallel during Polish phase.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002)
3. Complete Phase 3: User Story 1 (T003 - T004)
4. **STOP and VALIDATE**: Test `GET /api/v1/admin/usuarios?session=XYZ` filter retention
