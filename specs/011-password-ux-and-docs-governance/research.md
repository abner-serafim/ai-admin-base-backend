# Technical Research: Password Security UX, Anti-Autofill & Documentation Governance

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/011-password-ux-and-docs-governance/spec.md)
**Status**: Completed

## 1. Password Complexity & Real-Time UX Validation

### Criteria Definition
```typescript
export interface PasswordValidationResult {
  hasMinLength: boolean; // >= 8 chars
  hasUppercase: boolean; // /[A-Z]/
  hasLowercase: boolean; // /[a-z]/
  hasNumber: boolean;    // /[0-9]/
  hasSpecialChar: boolean; // /[@$!%*?&#]/
  isValid: boolean;
}
```

### Visual "Colinha" Checklist
- Renders dynamically below the password input once `dirty` or focused.
- Each item has green `Check` (stroke width 2) or red `X` / muted dot.
- Confirmation field:
  - `create`: always visible, mandatory.
  - `edit`: hidden until password input contains at least 1 character.

---

## 2. Anti-Autofill Strategy

- Browsers aggressively autofill passwords when they detect `type="password"`.
- Applying `autoComplete="new-password"` directly to both the main password input and the confirmation input instructs Chromium, Firefox, and Safari to never prefill credentials on load.

---

## 3. Documentation Governance Standard (`docs/como-usar.md`)

### Closed-Loop Maintenance Workflow
1. Read `docs/index.md` before research/code generation.
2. If changing an existing module in `apps/api/src/modules/[module]/`, update `docs/modules/[module].md`.
3. If creating a new module, generate `docs/modules/[module].md` and link it in `docs/modules/index.md`.
4. If modifying core infrastructure, update `docs/core/[feature].md`.
