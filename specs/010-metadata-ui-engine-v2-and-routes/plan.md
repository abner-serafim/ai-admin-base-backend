# Implementation Plan: Metadata UI Engine V2 & Dedicated Route Architecture

**Branch**: `010-metadata-ui-engine-v2-and-routes` | **Date**: 2026-08-30 | **Spec**: [spec.md](file:///home/links/dev/admin/base/specs/010-metadata-ui-engine-v2-and-routes/spec.md)

**Input**: Feature specification from `specs/010-metadata-ui-engine-v2-and-routes/spec.md`

## Summary

Expand the `@shared/contracts` metadata contract with polymorphic UI components and field visibility flags, update backend entity metadata registries, implement dedicated Next.js App Router sub-routes (`/admin/[entity]`, `/admin/[entity]/new`, `/admin/[entity]/[id]`, `/admin/[entity]/[id]/edit`), create the polymorphic `FIELD_REGISTRY` engine with specialized fields (`InativoCheckboxField`, `RelationNtoNField`, `DateField`, `PasswordField`, `TextField`, `NumberField`), and implement cached option deduplication with TanStack Query.

## Technical Context

**Language/Version**: TypeScript 5.5+ / Next.js 15 App Router / React 19 / TanStack Query
**Primary Dependencies**: `@shared/contracts`, `@tanstack/react-query`, `lucide-react`, `tailwindcss`
**Architecture**: Polymorphic UI Component Engine with Dedicated Deep-Linked Subroutes

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (Library-First / Monorepo)**: PASS. Metadata contracts updated in `@shared/contracts` and consumed by both `apps/api` and `apps/web`.
- **Principle II (Clean Architecture)**: PASS. Pure presentation layer with zero raw `fetch()` calls, using `AdminService`.

## Project Structure

### Documentation (this feature)

```text
specs/010-metadata-ui-engine-v2-and-routes/
├── plan.md              # Implementation plan
├── research.md          # Architecture & routing design
├── data-model.md        # Extended metadata contracts
├── quickstart.md        # Validation checklist
└── checklists/
    └── requirements.md  # Quality checklist
```

### Source Code Changes

```text
packages/contracts/
└── src/metadata/admin.ts                      # Extended FieldMeta, UiComponentType, RelationConfig

apps/api/
└── src/modules/admin/admin.registry.ts         # Updated invariants for Usuario and Perfil

apps/web/src/
├── components/dynamic-admin/fields/
│   ├── field.interface.ts                     # FieldComponentProps, FieldRenderMode
│   ├── field-registry.ts                      # FIELD_REGISTRY map
│   ├── field-renderer.tsx                     # FieldRenderer dispatcher
│   ├── text.field.tsx
│   ├── number.field.tsx
│   ├── password.field.tsx
│   ├── inativo-checkbox.field.tsx
│   ├── date.field.tsx
│   └── relation-n-n.field.tsx
├── components/admin/
│   └── dynamic-data-table.tsx                 # Actions: Visualizar, Editar, Excluir + Badges
└── app/(admin)/admin/[entity]/
    ├── page.tsx                               # List page
    ├── new/page.tsx                           # Create page
    └── [id]/
        ├── page.tsx                           # View page
        └── edit/page.tsx                      # Edit page
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| None | N/A | N/A |
