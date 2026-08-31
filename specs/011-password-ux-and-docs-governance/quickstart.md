# Quickstart Validation Guide: Password Security UX & Documentation Governance

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/011-password-ux-and-docs-governance/spec.md)

## Validation Checklist

### 1. Password Checklist & Anti-Autofill Validation
1. Open `http://localhost:3000/admin/usuarios/new`.
2. Inspect password inputs: verify `autoComplete="new-password"` is present on both inputs.
3. Type in the password field:
   - Verify that the checklist appears with 5 criteria.
   - Verify green checkmarks appear as criteria are satisfied (`Abc123!@`).
   - Verify confirmation field validates equality and alerts on mismatch.

### 2. Edit Mode Omission Validation
1. Open `http://localhost:3000/admin/usuarios/1/edit`.
2. Verify password input starts completely empty and confirmation field is hidden.
3. Save the form without touching password:
   - Verify payload does NOT overwrite existing password with empty string or hash.

### 3. Documentation Governance
1. Review `docs/como-usar.md` for complete coverage of closed-loop rules.
2. Review `docs/modules/usuarios.md`, `docs/modules/perfis.md`, `docs/modules/categorias.md`.
