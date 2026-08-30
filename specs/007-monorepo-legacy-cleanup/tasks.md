# Tasks: Monorepo Legacy Files & Duplication Cleanup

**Input**: Design documents from `specs/007-monorepo-legacy-cleanup/`
**Prerequisites**: [plan.md](file:///home/links/dev/admin/base/specs/007-monorepo-legacy-cleanup/plan.md), [spec.md](file:///home/links/dev/admin/base/specs/007-monorepo-legacy-cleanup/spec.md), [data-model.md](file:///home/links/dev/admin/base/specs/007-monorepo-legacy-cleanup/data-model.md), [quickstart.md](file:///home/links/dev/admin/base/specs/007-monorepo-legacy-cleanup/quickstart.md)

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user stories (US1, US2) from spec.md

---

## Phase 1: Setup (Pre-Deletion Safety Verification)

**Purpose**: Confirm all destination workspace files exist and are intact before deleting root items.

- [x] T001 Verify `apps/api/src/`, `apps/api/prisma/`, and `apps/api/Dockerfile` existence and integrity

---

## Phase 2: User Story 1 - Elimination of Root Legacy Duplications (Priority: P1) 🎯 MVP

**Goal**: Permanently delete all redundant and obsolete files from the repository root.

**Independent Test**: Verify via `ls` that no legacy source folders or config files remain at repository root.

- [x] T002 [P] [US1] Remove legacy root `src/` directory
- [x] T003 [P] [US1] Remove legacy root `prisma/` directory
- [x] T004 [P] [US1] Remove legacy root `test/` directory
- [x] T005 [P] [US1] Remove legacy root `dist/` directory
- [x] T006 [P] [US1] Remove legacy root `Dockerfile`
- [x] T007 [P] [US1] Remove legacy root `package-lock.json`
- [x] T008 [P] [US1] Remove legacy root `tsconfig.json`
- [x] T009 [P] [US1] Remove legacy root `vitest.config.ts` and `vitest.config.e2e.ts`

**Checkpoint**: Repository root contains only canonical monorepo configuration files and workspace directories.

---

## Phase 3: User Story 2 - Workspace Cleanliness & Build Validation (Priority: P2)

**Goal**: Validate full monorepo compilation, dependency graph, and test suites after cleanup.

**Independent Test**: Run `pnpm build` and `pnpm test` to verify zero broken references.

- [x] T010 [US2] Re-run `pnpm install` across the monorepo
- [x] T011 [US2] Run `pnpm --filter @shared/contracts build`
- [x] T012 [US2] Run `pnpm build` across all monorepo packages (`@shared/contracts`, `@apps/api`, `@apps/web`)
- [x] T013 [US2] Run `pnpm --filter @apps/api test`

**Checkpoint**: Monorepo builds and tests pass cleanly with 100% success rate.

---

## Phase 4: Polish & Final Verification

**Purpose**: Final audit of workspace cleanliness.

- [x] T014 Verify root directory structure strictly matches canonical layout in `data-model.md`

---

## Dependencies & Execution Order

### Phase Dependencies
1. **Setup (Phase 1)**: Verifies target workspace integrity.
2. **User Story 1 (Phase 2 - P1)**: Deletes redundant files from root.
3. **User Story 2 (Phase 3 - P2)**: Validates builds and test suites against pruned structure.
4. **Polish (Phase 4)**: Final structure inspection.

---

## Implementation Strategy

### MVP Scope (User Story 1 Only)
1. Verify `apps/api` contains full source code.
2. Remove root legacy files (`src/`, `prisma/`, `test/`, `Dockerfile`, `tsconfig.json`, `package-lock.json`, `vitest.config*.ts`).
3. Run `pnpm build` to confirm.
