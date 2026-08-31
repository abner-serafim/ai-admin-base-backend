# Tasks: Password Security UX, Anti-Autofill & Documentation Governance

**Input**: Design documents from `specs/011-password-ux-and-docs-governance/`
**Prerequisites**: [plan.md](file:///home/links/dev/admin/base/specs/011-password-ux-and-docs-governance/plan.md), [spec.md](file:///home/links/dev/admin/base/specs/011-password-ux-and-docs-governance/spec.md), [data-model.md](file:///home/links/dev/admin/base/specs/011-password-ux-and-docs-governance/data-model.md), [quickstart.md](file:///home/links/dev/admin/base/specs/011-password-ux-and-docs-governance/quickstart.md)

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user stories (US1, US2, US3) from spec.md

---

## Phase 1: Setup & Shared Contracts

**Purpose**: Define canonical Zod validation schemas for password complexity.

- [x] T001 [P] [US2] Create `packages/contracts/src/entities/usuario.schema.ts` with `PasswordSchema`, `CreateUsuarioContract`, and `UpdateUsuarioContract`
- [x] T002 [US2] Export usuario schemas in `packages/contracts/src/index.ts` and compile package (`pnpm --filter @shared/contracts build`)

---

## Phase 2: User Story 1 - Password UX, Real-Time Checklist & Anti-Autofill (Priority: P1) 🎯 MVP

**Goal**: Deliver interactive real-time visual checklist ("colinha"), anti-autofill protection, and edit-mode payload omission.

**Independent Test**: Navigate to `/admin/usuarios/new` and `/admin/usuarios/1/edit`, type in the password input, verify checklist icons and confirmation behavior.

- [x] T003 [US1] Refactor `PasswordField` in `apps/web/src/components/dynamic-admin/fields/password.field.tsx` with `autoComplete="new-password"`, 5-criteria real-time checklist ("colinha"), and dynamic confirmation field
- [x] T004 [US1] Update `DynamicForm` in `apps/web/src/components/admin/dynamic-form.tsx` to omit empty password strings from update payload in `edit` mode

**Checkpoint**: Password creation and editing flows enforce all UX, anti-autofill, and security invariants.

---

## Phase 3: User Story 3 - Documentation Governance System (Priority: P3)

**Goal**: Implement canonical living documentation standard in `docs/como-usar.md` and synchronize module documentation.

**Independent Test**: Verify that `docs/como-usar.md` and all module docs in `docs/modules/` accurately reflect the system state.

- [x] T005 [P] [US3] Create `docs/como-usar.md` with initial reading map (`docs/index.md`), closed-loop maintenance rules, and canonical module template
- [x] T006 [P] [US3] Create and synchronize `docs/modules/usuarios.md`, `docs/modules/perfis.md`, `docs/modules/categorias.md`, and `docs/modules/index.md`

---

## Phase 4: Polish & Validation

**Purpose**: Verify build integrity and end-to-end user navigation.

- [x] T007 [P] Verify monorepo build with `pnpm build`
- [x] T008 Execute validation checklist per `specs/011-password-ux-and-docs-governance/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
1. **Setup (Phase 1)**: Zod schemas in `@shared/contracts`.
2. **User Story 1 (Phase 2 - P1)**: `PasswordField` & `DynamicForm` enhancements.
3. **User Story 3 (Phase 3 - P3)**: Living documentation and module specs.
4. **Polish (Phase 4)**: Build and verification.
