# Feature Specification: Metadata UI Engine V2 & Dedicated Route Architecture

**Feature Branch**: `010-metadata-ui-engine-v2-and-routes`

**Created**: 2026-08-30

**Status**: Draft

**Input**: Specification defined in `.spec/09-metadata-ui-engine-v2.md`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Dedicated Route Navigation for Administrative Entities (Priority: P1) 🎯 MVP

As an administrator, I want to navigate to dedicated, bookmarked URLs for creating (`/admin/[entity]/new`), viewing (`/admin/[entity]/[id]`), and editing (`/admin/[entity]/[id]/edit`) records, so that complex forms load cleanly without modal clutter and deep-linking works across the application.

**Why this priority**: Segregates concerns, allows deep-linking and lazy-loading of heavy relational datasets per page.

**Independent Test**:
- Navigate directly to `http://localhost:3000/admin/usuarios/new` and verify the dedicated creation page renders.
- Click "Visualizar" on a user row in the table and verify navigation to `/admin/usuarios/1`.
- Click "Editar" on a user row in the table and verify navigation to `/admin/usuarios/1/edit`.
- Click "Excluir" and verify an accessible confirmation dialog before soft-deleting.

**Acceptance Scenarios**:

1. **Given** `/admin/[entity]` list table, **When** clicking "Novo Registro", **Then** the browser navigates to `/admin/[entity]/new`.
2. **Given** a table row, **When** clicking "Visualizar", **Then** the browser navigates to `/admin/[entity]/[id]` rendering read-only field views.
3. **Given** a table row, **When** clicking "Editar", **Then** the browser navigates to `/admin/[entity]/[id]/edit` pre-populated with entity data.
4. **Given** a table row, **When** clicking "Excluir", **Then** a confirmation dialog opens; upon confirmation, the record is soft-deleted and the table updates.

---

### User Story 2 - Expanded Metadata Contract & Backend Invariants (Priority: P2)

As a fullstack developer, I want the `@shared/contracts` metadata schema (`FieldMeta`) to support explicit UI component types (`uiComponent`), per-screen visibility flags (`listable`, `viewable`, `creatable`, `editable`), and relation configs (`relation`), so that backend metadata strictly controls dynamic UI behavior without hardcoded frontend logic.

**Why this priority**: Provides single-source-of-truth metadata governance for frontend components.

**Independent Test**: Fetch `/api/proxy/admin/usuarios/schema` and verify that all fields define `uiComponent`, `listable`, `viewable`, `creatable`, `editable`, and relation endpoints.

**Acceptance Scenarios**:

1. **Given** backend `admin.registry.ts`, **When** querying metadata for `usuarios`, **Then** `id` has `creatable: false`, `editable: false`; `inativo` uses `inativo-checkbox`; `senha` uses `password` with `listable: false`, `viewable: false`; and `perfis` uses `relation-n-n`.
2. **Given** `@shared/contracts`, **When** compiled, **Then** `UiComponentType` and `RelationConfig` are strongly typed and exported.

---

### User Story 3 - Polymorphic Field Component Engine & NxN Relations (Priority: P3)

As an administrator viewing or editing complex relational data (such as user profiles/roles), I want dynamic forms and tables to use a polymorphic component registry (`FIELD_REGISTRY`) that renders badges for N-N relations in list/view modes and multi-select checkboxes in create/edit modes with automatic deduplicated caching.

**Why this priority**: Eliminates `[object Object]` bugs, provides beautiful UI badges, and ensures zero redundant HTTP calls for relation options.

**Independent Test**: Open `/admin/usuarios` and verify that the `perfis` column renders styled badges (e.g. `[Administrador]`), and opening `/admin/usuarios/new` renders checkboxes for available profiles fetched once with TanStack Query.

**Acceptance Scenarios**:

1. **Given** `InativoCheckboxField`, **When** rendered in `list`/`view`, **Then** it renders a green "Ativo" or red "Inativo" badge; in `edit`, it renders an inactivate toggle; in `create`, it returns `null`.
2. **Given** `RelationNtoNField`, **When** rendered across 20 table rows, **Then** relation options (`/admin/perfis`) are fetched exactly once via TanStack Query and cached for 10 minutes.
3. **Given** `FIELD_REGISTRY`, **When** a field with `uiComponent: 'date'` is rendered, **Then** `DateField` formats dates appropriately for each render mode (`list`, `view`, `create`, `edit`).

---

### Edge Cases

- What happens if a related entity option endpoint is temporarily empty? The `RelationNtoNField` displays an empty placeholder ("-") in view/list modes and an informative note ("Nenhuma opção disponível") in edit/create modes.
- What happens if a user navigates to `/admin/[entity]/999999` (non-existent ID)? The view and edit pages display an informative "Registro não encontrado" card with a button to return to the list page.
- How is the password field handled during user editing? In `edit` mode, the password field is optional; leaving it empty preserves the existing hash in the backend.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `@shared/contracts` MUST expand `FieldMeta` with `uiComponent: UiComponentType`, `listable`, `viewable`, `creatable`, `editable`, and `relation?: RelationConfig`.
- **FR-002**: Backend `admin.registry.ts` in `apps/api` MUST register `usuarios` and `perfis` with complete `uiComponent` invariants.
- **FR-003**: `apps/web` MUST implement dedicated Next.js App Router subroutes:
  - `apps/web/src/app/(admin)/admin/[entity]/page.tsx` (List)
  - `apps/web/src/app/(admin)/admin/[entity]/new/page.tsx` (Create)
  - `apps/web/src/app/(admin)/admin/[entity]/[id]/page.tsx` (View)
  - `apps/web/src/app/(admin)/admin/[entity]/[id]/edit/page.tsx` (Edit)
- **FR-004**: `DynamicDataTable` MUST render explicit "Visualizar", "Editar", and "Excluir" action buttons.
- **FR-005**: `apps/web` MUST implement the polymorphic field architecture in `src/components/dynamic-admin/fields/`:
  - `field.interface.ts` (`FieldComponentProps`, `FieldRenderMode`)
  - `field-registry.ts` (`FIELD_REGISTRY`)
  - `field-renderer.tsx` (`FieldRenderer`)
  - Specific fields: `text.field.tsx`, `number.field.tsx`, `password.field.tsx`, `inativo-checkbox.field.tsx`, `date.field.tsx`, `relation-n-n.field.tsx`, `relation-1-n.field.tsx`.
- **FR-006**: `RelationNtoNField` MUST fetch options via `TanStack Query` with `staleTime: 10 * 60 * 1000` (10 minutes) for query deduplication.
- **FR-007**: Deletion in `DynamicDataTable` MUST prompt the user with a confirmation dialog before executing `AdminService.deleteRecord`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of entity actions (Create, View, Edit) operate on independent, shareable URLs.
- **SC-002**: Zero `[object Object]` representations rendered in tables or forms for relational data.
- **SC-003**: 100% deduplication of relational option queries during table rendering (1 HTTP request for all rows).
- **SC-004**: Monorepo passes full build (`pnpm build`) with zero type errors.

## Assumptions

- Backend API generic controller supports `GET /admin/:resource`, `GET /admin/:resource/:id`, `POST /admin/:resource`, `PATCH /admin/:resource/:id`, `DELETE /admin/:resource/:id`.
- Default entities configured for admin navigation include `usuarios` and `perfis`.
