# Implementation Plan: Web Authentication, Login Page & Session Management

**Branch**: `008-web-auth-login-session` | **Date**: 2026-08-30 | **Spec**: [spec.md](file:///home/links/dev/admin/base/specs/008-web-auth-login-session/spec.md)

**Input**: Feature specification from `specs/008-web-auth-login-session/spec.md`

## Summary

Implement root route redirection (`/` → `/login`), Next.js Edge Middleware for route protection, an administrative Login Page (`/login`) with Zod validation, BFF cookie session management (`session_token`), and an administrative layout with user header and logout action.

## Technical Context

**Language/Version**: TypeScript 5.5+ / Next.js 15 App Router / React 19
**Primary Dependencies**: `@shared/contracts`, `@tanstack/react-query`, `@reduxjs/toolkit`, `lucide-react`, `tailwindcss`, `zod`
**Security**: HTTP-Only Secure Cookies (`session_token`), Next.js Edge Middleware route guards

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (Library-First / Monorepo)**: PASS. Uses `@shared/contracts` for login DTOs and API envelopes.
- **Principle II (Security & Stateless JWT)**: PASS. Keeps JWT in HTTP-Only cookies with server-side proxy relay.

## Project Structure

### Documentation (this feature)

```text
specs/008-web-auth-login-session/
├── plan.md              # Implementation plan
├── research.md          # Middleware & BFF cookie strategy
├── data-model.md        # Session contracts & credentials schema
├── quickstart.md        # Validation scenarios
└── checklists/
    └── requirements.md  # Quality checklist
```

### Source Code Changes (`apps/web`)

```text
apps/web/
├── src/
│   ├── middleware.ts                         # Edge route guard (redirects unauthenticated to /login)
│   ├── app/
│   │   ├── page.tsx                          # Root page redirect to /login or /admin/usuarios
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │       └── page.tsx                  # Administrative Login page
│   │   ├── (admin)/
│   │   │   ├── layout.tsx                    # Header, Navigation, and Logout button
│   │   │   └── admin/[entity]/page.tsx       # Dynamic entity page
│   │   └── api/proxy/[...path]/
│   │       └── route.ts                      # BFF proxy with session cookie interceptor
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| None | N/A | N/A |
