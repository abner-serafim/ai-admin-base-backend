# Implementation Plan: Password Security UX, Anti-Autofill & Documentation Governance

**Branch**: `011-password-ux-and-docs-governance` | **Date**: 2026-08-30 | **Spec**: [spec.md](file:///home/links/dev/admin/base/specs/011-password-ux-and-docs-governance/spec.md)

**Input**: Feature specification from `specs/011-password-ux-and-docs-governance/spec.md`

## Summary

Implement a robust real-time interactive password complexity checklist ("colinha") in `PasswordField` supporting `autoComplete="new-password"`, conditional confirmation fields, payload password omission in edit mode, shared Zod complexity contracts in `@shared/contracts`, and produce the living documentation system with `docs/como-usar.md` and module documentations.

## Technical Context

**Language/Version**: TypeScript 5.5+ / Next.js 15 App Router / React 19 / Zod
**Primary Dependencies**: `@shared/contracts`, `lucide-react`, `tailwindcss`
**Architecture**: Real-Time Client-Side Validation + Shared Zod Contract Enforcement + Documentation Governance

## Constitution Check

- **Principle I (Library-First / Monorepo)**: PASS. Password schemas defined in `@shared/contracts` and exported for client/server use.
- **Principle II (Clean Architecture)**: PASS. UI logic isolated within `PasswordField` and documentation living standard maintained.

## Project Structure

### Documentation (this feature)

```text
specs/011-password-ux-and-docs-governance/
├── plan.md              # Implementation plan
├── research.md          # Architecture & checklist design
├── data-model.md        # Extended Zod contracts & doc structure
├── quickstart.md        # Validation checklist
└── checklists/
    └── requirements.md  # Quality checklist
```

### Source Code Changes

```text
packages/contracts/
├── src/entities/usuario.schema.ts             # PasswordSchema, CreateUsuarioContract, UpdateUsuarioContract
└── src/index.ts                               # Export contracts

apps/web/src/
├── components/dynamic-admin/fields/
│   └── password.field.tsx                     # Enhanced PasswordField with checklist, confirmation & anti-autofill
└── components/admin/
    └── dynamic-form.tsx                       # Omit empty password from update payload

docs/
├── como-usar.md                               # Canonical documentation governance guide
└── modules/
    ├── index.md                               # Modules index
    ├── usuarios.md                            # Usuario module doc
    ├── perfis.md                              # Perfil module doc
    └── categorias.md                          # Categoria module doc
```
