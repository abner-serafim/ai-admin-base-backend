# Technical Research: Web Authentication & Session Management

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/008-web-auth-login-session/spec.md)
**Status**: Completed

## 1. Next.js App Router Middleware vs. Page-Level Redirects

### Decision
Implement both:
1. **Next.js Edge Middleware (`apps/web/src/middleware.ts`)**: Evaluates incoming requests on `/`, `/login`, and `/admin/*`. Inspects `req.cookies.get('session_token')`. If missing on protected routes, redirects to `/login`. If present on `/login` or `/`, redirects to `/admin/usuarios`.
2. **Root Page (`apps/web/src/app/page.tsx`)**: Acts as a fallback permanent redirect to `/login` or `/admin/usuarios`.

### Rationale
- Middleware prevents content flashing and blocks unauthorized requests before rendering React components.
- Direct root access (`http://localhost:3000/`) resolves with HTTP 307/308 redirect immediately.

---

## 2. Cookie Management in BFF Proxy

### Decision
In `apps/web/src/app/api/proxy/[...path]/route.ts`:
- On `POST /api/proxy/auth/login`: When backend responds with `200 OK` containing `accessToken` (or `token`), the BFF route extracts the token and attaches `Set-Cookie: session_token=<token>; HttpOnly; Path=/; SameSite=Lax`.
- On `POST /api/proxy/auth/logout`: The BFF route forwards the logout request to the backend and clears the `session_token` cookie via `Set-Cookie: session_token=; Max-Age=0; Path=/`.

### Rationale
- Keeps JWT token completely hidden from client-side JavaScript, mitigating XSS security vulnerabilities.
- Seamlessly propagates authorization header to internal API backend requests.

---

## 3. UI/UX Aesthetics & Design System

### Decision
Construct the `/login` page with:
- Centered glassmorphic card design.
- Clear error banner rendering `ApiErrorResponse` messages.
- Clean inputs with visual focus states, password visibility toggle, and loading state on submission.
- Admin Layout (`apps/web/src/app/(admin)/layout.tsx`) featuring header with user details, breadcrumb, and logout button.
