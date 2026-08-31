# Tasks: Metadata UI Engine V2 & Dedicated Route Architecture

**Input**: Design documents from `specs/010-metadata-ui-engine-v2-and-routes/`
**Prerequisites**: [plan.md](file:///home/links/dev/admin/base/specs/010-metadata-ui-engine-v2-and-routes/plan.md), [spec.md](file:///home/links/dev/admin/base/specs/010-metadata-ui-engine-v2-and-routes/spec.md), [data-model.md](file:///home/links/dev/admin/base/specs/010-metadata-ui-engine-v2-and-routes/data-model.md), [quickstart.md](file:///home/links/dev/admin/base/specs/010-metadata-ui-engine-v2-and-routes/quickstart.md)

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user stories (US1, US2, US3) from spec.md

---

## Phase 1: Setup & Foundational Contracts

**Purpose**: Expand metadata contracts and register entity invariants in backend.

- [x] T001 [P] Update `packages/contracts/src/metadata/admin.ts` with `UiComponentType`, `RelationConfig`, and extended `FieldMeta` flags
- [x] T002 Compile `@shared/contracts` package (`pnpm --filter @shared/contracts build`)
- [x] T003 Update `apps/api/src/modules/admin/admin.registry.ts` with invariant metadata for `usuarios` and `perfis`

---

## Phase 2: User Story 1 - Dedicated Route Navigation (Priority: P1) 🎯 MVP

**Goal**: Deliver deep-linked subroutes for List, Create, View, and Edit entity workflows.

**Independent Test**: Navigate to `/admin/usuarios`, click "Novo Registro" (`/admin/usuarios/new`), click "Visualizar" (`/admin/usuarios/1`), and click "Editar" (`/admin/usuarios/1/edit`).

- [x] T004 [US1] Refactor `DynamicDataTable` in `apps/web/src/components/admin/dynamic-data-table.tsx` with explicit "Visualizar", "Editar", and "Excluir" actions
- [x] T005 [US1] Update `apps/web/src/app/(admin)/admin/[entity]/page.tsx` as dedicated listing page navigating to sub-routes
- [x] T006 [US1] Implement dedicated creation page at `apps/web/src/app/(admin)/admin/[entity]/new/page.tsx`
- [x] T007 [US1] Implement dedicated detail view page at `apps/web/src/app/(admin)/admin/[entity]/[id]/page.tsx`
- [x] T008 [US1] Implement dedicated edit page at `apps/web/src/app/(admin)/admin/[entity]/[id]/edit/page.tsx`

**Checkpoint**: Entity CRUD workflows operate seamlessly across distinct URLs.

---

## Phase 3: User Story 2 & 3 - Polymorphic Field Engine & NxN Relations (Priority: P2/P3)

**Goal**: Implement polymorphic field components responding to `list`, `view`, `create`, `edit` modes, including badges and multi-select for NxN relations with deduplicated caching.

**Independent Test**: View `/admin/usuarios` and `/admin/usuarios/new` to verify that `perfis` renders badges in the table and checkboxes in the form.

- [x] T009 [US2] Implement field interfaces in `apps/web/src/components/dynamic-admin/fields/field.interface.ts`
- [x] T010 [US3] Implement `TextField` and `NumberField` in `apps/web/src/components/dynamic-admin/fields/text.field.tsx` and `number.field.tsx`
- [x] T011 [US3] Implement `PasswordField` in `apps/web/src/components/dynamic-admin/fields/password.field.tsx`
- [x] T012 [US3] Implement `InativoCheckboxField` in `apps/web/src/components/dynamic-admin/fields/inativo-checkbox.field.tsx`
- [x] T013 [US3] Implement `DateField` in `apps/web/src/components/dynamic-admin/fields/date.field.tsx`
- [x] T014 [US3] Implement `RelationNtoNField` in `apps/web/src/components/dynamic-admin/fields/relation-n-n.field.tsx` with TanStack Query deduplication
- [x] T015 [US3] Implement `FieldRegistry` and `FieldRenderer` dispatcher in `apps/web/src/components/dynamic-admin/fields/field-registry.ts` and `field-renderer.tsx`
- [x] T016 [US3] Refactor `DynamicForm` in `apps/web/src/components/admin/dynamic-form.tsx` to use `FieldRenderer`

---

## Phase 4: Polish & Validation

**Purpose**: Verify build integrity and end-to-end user navigation.

- [x] T017 [P] Verify monorepo build with `pnpm build`
- [x] T018 Execute validation checklist per `specs/010-metadata-ui-engine-v2-and-routes/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
1. **Setup (Phase 1)**: Contracts and backend metadata.
2. **User Story 1 (Phase 2 - P1)**: Dedicated subroutes.
3. **User Story 2 & 3 (Phase 3 - P2/P3)**: Polymorphic field components & NxN relations.
4. **Polish (Phase 4)**: Build and verification.

---

## Implementation Strategy

### MVP Scope (Phase 1 + Phase 2)
1. Update `FieldMeta` in `@shared/contracts`.
2. Build contracts.
3. Create dedicated Next.js routes (`/admin/[entity]`, `/new`, `/[id]`, `/[id]/edit`).
4. Implement polymorphic field components.
