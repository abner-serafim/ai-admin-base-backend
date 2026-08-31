# Feature Specification: Password Security UX, Anti-Autofill & Documentation Governance

**Feature Branch**: `011-password-ux-and-docs-governance`
**Source Specification**: [`.spec/10-password-ux-and-docs-governance.md`](file:///home/links/dev/admin/base/.spec/10-password-ux-and-docs-governance.md)
**Created**: 2026-08-30
**Status**: Draft

---

## 1. Executive Summary

This specification enforces strict password security rules across the monorepo architecture, including:
1. **Interactive Real-Time Password Complexity UX (`PasswordField`)**: Visual checklist ("colinha") validating 5 simultaneous criteria (Length ≥ 8, Uppercase, Lowercase, Number, Special Character `@$!%*?&#`), confirmation matching, and anti-autofill measures (`autoComplete="new-password"`).
2. **Strict Mode Rendering Invariants**:
   - `create`: Mandatory password & confirmation fields starting strictly empty. Form submission blocked unless all criteria pass and passwords match.
   - `edit`: Password starts empty ("leave blank to keep unchanged"). Confirmation field dynamically appears only after user types in the password input. If empty, password is completely omitted from the update payload (`PATCH/PUT`).
   - `list` / `view`: Completely hidden / omitted.
3. **Shared Contracts Validation (`@shared/contracts`)**: Zod schemas (`PasswordSchema`, `CreateUsuarioContract`, `UpdateUsuarioContract`).
4. **Documentation Governance Manual (`docs/como-usar.md`)**: Canonical living documentation standard for closed-loop module maintenance across `docs/`.

---

## 2. User Stories

### User Story 1: Interactive Real-Time Password Checklist & Anti-Autofill (Priority: P1) 🎯 MVP

As an administrator creating or updating a user account,
I want real-time interactive visual feedback ("colinha") on each password complexity rule and a matching confirmation field with anti-autofill protection,
So that I create secure passwords without browser autofill accidentally corrupting my entries.

#### Acceptance Criteria
- [ ] **Anti-Autofill**: Both password and confirmation inputs have `autoComplete="new-password"`.
- [ ] **Real-Time Checklist**: Interactive checklist appears as soon as the password field is touched/dirty:
  - Minimum 8 characters (`Check` / `X`)
  - At least 1 uppercase letter (`[A-Z]`) (`Check` / `X`)
  - At least 1 lowercase letter (`[a-z]`) (`Check` / `X`)
  - At least 1 number (`[0-9]`) (`Check` / `X`)
  - At least 1 special character (`[@$!%*?&#]`) (`Check` / `X`)
- [ ] **Password Confirmation**:
  - In `create` mode: Confirmation is mandatory, starts empty, and alerts immediately if `senha !== confirmacaoSenha`.
  - In `edit` mode: Confirmation remains hidden until user types in the password field. If password field is empty, password is not changed and omitted from payload.

---

### User Story 2: Contracts Schema Validation (Priority: P2)

As a backend API and frontend BFF consumer,
I want shared Zod validation schemas (`@shared/contracts`) to enforce identical password complexity rules,
So that invalid passwords are rejected consistently at both client and server boundaries.

#### Acceptance Criteria
- [ ] `PasswordSchema` exported in `@shared/contracts` validating regex and custom error messages.
- [ ] `CreateUsuarioContract` enforces mandatory `senha: PasswordSchema`.
- [ ] `UpdateUsuarioContract` allows optional `senha: z.union([PasswordSchema, z.literal('')])`.

---

### User Story 3: Documentation Governance System (Priority: P3)

As an autonomous AI agent and software engineer working on this repository,
I want a comprehensive `docs/como-usar.md` guide and living documentation structure,
So that any code change across `apps/api/src/modules/` or `apps/api/src/core/` automatically updates corresponding markdown documents in `docs/`.

#### Acceptance Criteria
- [ ] `docs/como-usar.md` created with initial reading map (`docs/index.md`), closed-loop maintenance rules, and canonical module template.
- [ ] `docs/modules/usuarios.md`, `docs/modules/perfis.md`, `docs/modules/categorias.md`, and `docs/modules/index.md` created and synchronized.

---

## 3. Success Criteria

1. **Security Compliance**: 100% of user password submissions adhere to the 5 complexity rules before reaching the database.
2. **Zero Accidental Password Resets**: In `edit` mode, opening and saving a user without touching the password field retains their existing hashed password.
3. **Living Documentation**: `docs/como-usar.md` establishes a reproducible, closed-loop documentation governance workflow for all AI agents.
