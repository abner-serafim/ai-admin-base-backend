# Tasks: Web Authentication, Login Page & Session Management

**Input**: Design documents from `specs/008-web-auth-login-session/`
**Prerequisites**: [plan.md](file:///home/links/dev/admin/base/specs/008-web-auth-login-session/plan.md), [spec.md](file:///home/links/dev/admin/base/specs/008-web-auth-login-session/spec.md), [data-model.md](file:///home/links/dev/admin/base/specs/008-web-auth-login-session/data-model.md), [quickstart.md](file:///home/links/dev/admin/base/specs/008-web-auth-login-session/quickstart.md)

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user stories (US1, US2, US3) from spec.md

---

## Phase 1: Foundational (Authentication Contracts)

**Purpose**: Shared validation schemas and types for authentication payloads.

- [x] T001 [P] Define authentication schemas (`LoginCredentialsSchema`, `LoginCredentials`, `AuthSuccessData`) in `packages/contracts/src/entities/auth.ts` and export in `packages/contracts/src/index.ts`
- [x] T002 Compile `@shared/contracts` package (`pnpm --filter @shared/contracts build`)

---

## Phase 2: User Story 1 - Unauthenticated Root Redirection & Route Guard (Priority: P1) 🎯 MVP

**Goal**: Automatically redirect unauthenticated traffic to `/login` and protect `/admin/*` routes from unauthorized direct access.

**Independent Test**: Request `http://localhost:3000/` or `http://localhost:3000/admin/usuarios` and verify immediate HTTP 307/308 redirection to `/login`.

- [x] T003 [US1] Implement root landing page redirect in `apps/web/src/app/page.tsx`
- [x] T004 [US1] Implement Next.js Edge Middleware route guards in `apps/web/src/middleware.ts` to enforce cookie-based route protection

**Checkpoint**: Root and admin routes automatically route unauthenticated users to `/login`.

---

## Phase 3: User Story 2 - Administrative Login Page & Authentication Flow (Priority: P2)

**Goal**: Deliver a responsive Login Page (`/login`) that authenticates against the backend API and stores the session JWT in secure HTTP-only cookies.

**Independent Test**: Submit valid credentials (`admin` / `admin`) on `/login` and verify that the session cookie is set and the user navigates into the admin area.

- [x] T005 [US2] Enhance BFF proxy route in `apps/web/src/app/api/proxy/[...path]/route.ts` to manage `session_token` cookie on login and logout requests
- [x] T006 [US2] Implement Login Page interface in `apps/web/src/app/(auth)/login/page.tsx` with Zod validation, error alerts, and submission states

**Checkpoint**: Users can log in successfully with credentials and receive a secure HTTP-only session cookie.

---

## Phase 4: User Story 3 - Session Lifecycle & Secure Logout (Priority: P3)

**Goal**: Provide an administrative layout with user information, persisted session state, and a logout button.

**Independent Test**: Click "Sair" on any admin page to trigger session invalidation and return to `/login`.

- [x] T007 [US3] Implement administrative layout in `apps/web/src/app/(admin)/layout.tsx` with top navbar, entity navigation links, and Logout action
- [x] T008 [US3] Update Redux UI store in `apps/web/src/store/index.ts` to manage user session state and profile display

**Checkpoint**: Authenticated users have a persistent navigation shell and can log out securely at any time.

---

## Phase 5: Polish & Validation

**Purpose**: Build verification and end-to-end authentication testing.

- [x] T009 [P] Compile all workspace applications via `pnpm build`
- [x] T010 Execute end-to-end validation checklist per `specs/008-web-auth-login-session/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies
1. **Foundational (Phase 1)**: Base contracts setup.
2. **User Story 1 (Phase 2 - P1)**: Redirection & route protection.
3. **User Story 2 (Phase 3 - P2)**: BFF cookie management & `/login` page.
4. **User Story 3 (Phase 4 - P3)**: Admin layout & logout action.
5. **Polish (Phase 5)**: Monorepo build and validation.

---

## Implementation Strategy

### MVP Scope (User Story 1 + User Story 2)
1. Setup auth schemas in contracts.
2. Implement root redirect and middleware in `apps/web`.
3. Implement `/login` page and BFF cookie handling.
4. Test login with `admin` / `admin` credentials.
