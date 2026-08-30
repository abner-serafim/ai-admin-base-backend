# Feature Specification: Web Authentication, Login Page & Session Management

**Feature Branch**: `008-web-auth-login-session`

**Created**: 2026-08-30

**Status**: Draft

**Input**: User description: "ao acessar o http://localhost:3000/ após o docker estar rodando gerou erro 404, mas como é um sistema administrativo deveria jogar sempre que não tiver logado para a pagina de login, caso não tenha essa pagina, construir login e criar um modelo de sessão para manter o usuário ativo enquanto o jwt for válido"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Unauthenticated Root Redirection & Route Guard (Priority: P1) 🎯 MVP

As an unauthenticated visitor accessing the administrative platform (e.g. visiting `http://localhost:3000/` or any protected `/admin/*` route), I want the system to automatically redirect me to the `/login` page instead of displaying a 404 or empty page, so that I can authenticate securely before accessing administrative features.

**Why this priority**: Solves the immediate 404 on the root landing page and protects administrative interfaces against unauthorized direct access.

**Independent Test**: Can be tested by opening a clean browser session at `http://localhost:3000/` or `http://localhost:3000/admin/usuarios` and verifying an immediate 307/308 redirection to `http://localhost:3000/login`.

**Acceptance Scenarios**:

1. **Given** an unauthenticated visitor accessing `/`, **When** the page request is received, **Then** Next.js middleware redirects the browser immediately to `/login`.
2. **Given** an unauthenticated visitor attempting to access `/admin/[entity]`, **When** the request is received, **Then** the route middleware redirects to `/login?redirect=/admin/[entity]`.
3. **Given** an authenticated user with a valid `session_token` cookie accessing `/` or `/login`, **When** the request is received, **Then** the user is redirected to `/admin/usuarios`.

---

### User Story 2 - Administrative Login Page & Authentication Flow (Priority: P2)

As an administrative user, I want a clean, responsive login interface where I can submit my username/login and password, so that my credentials are authenticated against the backend API and a secure session is established.

**Why this priority**: Provides the primary interface for administrative platform entry and session initialization.

**Independent Test**: Can be tested by entering valid credentials (`admin` / `admin`) on the `/login` page, verifying that the submission communicates with `/api/proxy/auth/login`, stores the secure HTTP-only cookie, and navigates into the administrative area.

**Acceptance Scenarios**:

1. **Given** the `/login` interface, **When** submitting valid credentials (e.g. `login: "admin"`, `senha: "admin"`), **Then** the application authenticates via the backend, sets the `session_token` cookie, and redirects the user to the admin area.
2. **Given** the `/login` interface, **When** submitting invalid credentials, **Then** an informative error message conforming to `ApiErrorResponse` is displayed without page reload.
3. **Given** empty or malformed fields, **When** submitting the form, **Then** client-side validation displays immediate field-level guidance.

---

### User Story 3 - Session Lifecycle & Secure Logout (Priority: P3)

As an authenticated administrator, I want my active session to persist seamlessly across page navigations and refreshes as long as the JWT is valid, and I want a one-click logout button that invalidates the session and returns me to the login page.

**Why this priority**: Guarantees persistent session ergonomics and allows secure termination of active credentials.

**Independent Test**: Can be tested by refreshing the `/admin/usuarios` page to verify persisted state, and clicking the "Sair" / Logout button to verify session invalidation and return to `/login`.

**Acceptance Scenarios**:

1. **Given** an active session, **When** navigating between administrative entities or reloading the browser, **Then** the user remains authenticated without re-entering credentials.
2. **Given** an authenticated user clicking "Sair", **When** the logout action executes, **Then** `/api/proxy/auth/logout` is invoked, the cookie is cleared, and the browser redirects to `/login`.
3. **Given** an expired session token, **When** making administrative API calls, **Then** the BFF proxy / middleware detects 401 Unauthorized and redirects to `/login`.

---

### Edge Cases

- What happens if the backend API is temporarily offline during login? The login page must display a clear, user-friendly connectivity error ("Serviço temporariamente indisponível") rather than an unhandled runtime exception.
- How does the system handle an already authenticated user manually visiting `/login`? The middleware intercepts and immediately redirects the user to the default admin landing page (`/admin/usuarios`).
- What happens if the `session_token` cookie is present but expired or tampered with? The server-side proxy route and middleware intercept the invalid token, clear the cookie, and prompt the user to log in again.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST configure Next.js Root Route (`/`) and Middleware to automatically redirect unauthenticated users to `/login` and authenticated users to `/admin/usuarios`.
- **FR-002**: System MUST implement a dedicated Login Page (`/login`) built with Next.js App Router, Tailwind CSS, and Shadcn UI components.
- **FR-003**: Login form MUST validate input fields (`login` and `senha`) using Zod schemas matching contracts.
- **FR-004**: System MUST authenticate credentials via the BFF proxy route `/api/proxy/auth/login` and store the resulting JWT token in a secure `httpOnly`, `SameSite=Lax` cookie named `session_token`.
- **FR-005**: System MUST provide an administrative top bar / sidebar containing user info and a logout action (`/api/proxy/auth/logout`) that clears the session cookie and redirects to `/login`.
- **FR-006**: System MUST protect all `/admin/*` routes with Next.js middleware, rejecting unauthenticated requests before page rendering occurs.
- **FR-007**: System MUST provide an Auth Provider / Hook in `apps/web` to expose user session state across React components.

### Key Entities *(include if feature involves data)*

- **AuthSession**: Client-side and middleware representation of the active session, containing user ID, login, name, permissions, and expiration timestamp.
- **LoginCredentials**: Payload contract containing `login` (string) and `senha` (string).
- **AuthResponse**: API payload returning `accessToken`, `refreshToken`, and user profile data wrapped in `ApiSuccessResponse`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Accessing `http://localhost:3000/` responds with HTTP 307/308 redirection to `/login` in under 50ms.
- **SC-002**: 100% of unauthenticated attempts to access protected routes (`/admin/*`) are intercepted and redirected to `/login`.
- **SC-003**: Submitting valid admin credentials completes the login process and renders `/admin/usuarios` in under 1 second.
- **SC-004**: Session tokens are stored exclusively in HTTP-only cookies, preventing JavaScript XSS token exfiltration.

## Assumptions

- Backend API provides functional `/api/v1/auth/login` and `/api/v1/auth/logout` endpoints.
- Default seeded administrator credentials remain `admin` / `admin`.
- Cookie security defaults to `httpOnly: true`, `path: '/'`, `sameSite: 'lax'`.
