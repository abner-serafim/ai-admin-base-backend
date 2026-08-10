# Feature Specification: User Auth, Session & Admin Engine Integration

**Feature Branch**: `004-user-auth-admin-sync`

**Created**: 2026-08-10

**Status**: Draft

**Input**: User description: "Aplicar o Admin Engine às tabelas 'Usuario' e 'Perfil', permitindo passar um array de perfis na criação/edição do usuário para sincronização automática na tabela 'UsuarioPerfil'. Adicionar seeding inicial do admin (id:1, nome: Admin, usuario: admin, senha: admin, email: admin@admin.com, perfil: Administrador id:1 com permissões totais para USUARIO e PERFIL). Implementar rotas de autenticação (login, refresh_token, logout), tabela 'usuario_sessoes' para auditoria de sessões, restrição por JWT e RBAC em todas as rotas do Admin Engine e sincronização em tempo real das permissões no Redis."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Authentication & Session Audit Lifecycle (Priority: P1)

As a system user, I want to log in using my credentials (login/email and password), obtain secure authentication tokens, refresh my session when needed, and log out cleanly, while the system records my session metadata (IP address, user agent, login timestamp, expiration), so that access is strictly authenticated and audited.

**Why this priority**: Core security prerequisite. Unlocks user identity, token issuance, session tracking, and protected API access.

**Independent Test**: Can be tested by invoking `/api/v1/auth/login` with valid seed credentials ("admin"/"admin"), verifying token receipt and `usuario_sessoes` record creation, refreshing the token via `/api/v1/auth/refresh_token`, and revoking session via `/api/v1/auth/logout`.

**Acceptance Scenarios**:

1. **Given** valid credentials (username "admin" and password "admin"), **When** submitting a POST to `/api/v1/auth/login`, **Then** the system authenticates the user using Argon2id, generates access and refresh tokens, creates an active session entry in `usuario_sessoes` recording IP and User-Agent, syncs user permissions to Redis, and returns the tokens in standard Envelope format.
2. **Given** a valid, active refresh token and matching session, **When** submitting a POST to `/api/v1/auth/refresh_token`, **Then** the system issues a new access token and updates session activity.
3. **Given** an authenticated user request, **When** submitting a POST to `/api/v1/auth/logout`, **Then** the system invalidates the session in `usuario_sessoes`, removes active tokens, and clears permissions from Redis.
4. **Given** invalid login credentials, **When** submitting a POST to `/api/v1/auth/login`, **Then** the system rejects the attempt with an authentication error without exposing internal details.

---

### User Story 2 - User & Profile Management via Admin Engine with Profile Sync (Priority: P2)

As an administrator, I want to manage Users and Profiles using the Admin Engine endpoints, including assigning multiple profiles to a user via a simple array of profile IDs, so that user-profile relationships in `usuario_perfil` are automatically synchronized.

**Why this priority**: Extends the Metadata-Driven Admin Engine to complex entity relationships (`Usuario` <-> `Perfil`), eliminating boilerplate junction table management.

**Independent Test**: Can be tested by creating or updating a user record via `POST /api/v1/admin/usuarios` passing `perfis: [1]` and verifying that the `usuario_perfil` junction table reflects the profile assignment.

**Acceptance Scenarios**:

1. **Given** an authenticated request to `POST /api/v1/admin/usuarios` with payload containing `perfis: [1]`, **When** the record is created, **Then** the Admin Engine persists the user and automatically creates corresponding entries in `usuario_perfil`.
2. **Given** an authenticated request to `PATCH /api/v1/admin/usuarios/:id` with payload updating `perfis: [1, 2]`, **When** the record is updated, **Then** the Admin Engine synchronizes `usuario_perfil` to match the updated list of profiles.
3. **Given** an administrative query for `GET /api/v1/admin/usuarios` or `GET /api/v1/admin/perfis`, **When** executed, **Then** records are listed with column filtering, sorting, and pagination according to entity metadata.

---

### User Story 3 - JWT Protection & Real-Time Redis Permission Enforcement (Priority: P3)

As a security system, I want all Admin Engine routes to enforce valid JWT authentication and check Redis permission sets (`user:{userId}:permissions`) in real time, so that unauthorized requests are denied instantly.

**Why this priority**: Guarantees zero-trust security and sub-millisecond RBAC enforcement across all administrative endpoints.

**Independent Test**: Can be tested by making HTTP requests to `/api/v1/admin/usuarios` without an `Authorization` header (expecting 401 Unauthorized) or with a user missing `USUARIO:list` permission in Redis (expecting 403 Forbidden).

**Acceptance Scenarios**:

1. **Given** an unauthenticated HTTP request to any `/api/v1/admin/*` endpoint, **When** executed, **Then** the system rejects the request immediately with HTTP 401 Unauthorized.
2. **Given** an authenticated user whose Redis permissions set `user:{userId}:permissions` lacks the required action permission (e.g. `USUARIO:delete`), **When** attempting that operation, **Then** the system returns HTTP 403 Forbidden.
3. **Given** a profile's permissions JSON being updated, **When** persisted, **Then** all affected active users have their Redis permissions set refreshed in real time.

---

### Edge Cases

- What happens when a user is deleted or deactivated while having active login sessions in `usuario_sessoes`?
- How does the system handle an array of invalid or non-existent profile IDs in the `perfis` parameter during user creation/update?
- What happens if Redis is temporarily unreachable during authentication token verification or permission checking?
- How are concurrent sessions from different devices/IPs managed for the same user account?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide database seed mechanisms that populate initial administrator data (`Usuario` ID 1 with login "admin", password "admin" hashed via Argon2id, email "admin@admin.com", assigned to `Perfil` ID 1 "Administrador" possessing full permissions for `USUARIO` and `PERFIL` modules).
- **FR-002**: System MUST implement authentication endpoints: `/api/v1/auth/login` (credential validation and token generation), `/api/v1/auth/refresh_token` (token renewal), and `/api/v1/auth/logout` (session invalidation).
- **FR-003**: System MUST create and maintain a `usuario_sessoes` data model storing session details (user reference, token identifier/hash, IP address, user agent, login timestamp, expiration timestamp, active status).
- **FR-004**: System MUST register metadata definitions for `Usuario` and `Perfil` in the Admin Engine (`AdminRegistryService`).
- **FR-005**: System MUST extend Admin Engine mutation handling for `Usuario` to support array input `perfis: number[]`, automatically synchronizing junction records in `usuario_perfil`.
- **FR-006**: System MUST enforce JWT Authentication Guard globally on all Admin Engine endpoints (`/api/v1/admin/*`), requiring a valid `Authorization: Bearer <token>` header.
- **FR-007**: System MUST maintain user permission sets in Redis (`user:{userId}:permissions`) and enforce RBAC checks dynamically via `RbacGuard` for every administrative action.
- **FR-008**: System MUST format all authentication errors as RFC 7807 problem details and all success responses in standard Envelope JSON.

### Key Entities

- **Usuario Session**: Audit entity representing an active user login session, linking a user to device details (IP, user agent), session tokens, and expiration dates.
- **Usuario**: Business entity representing platform users, linked to multiple profiles.
- **Perfil**: Security entity defining administrative roles and permission sets in JSON format.
- **UsuarioPerfil**: Junction entity establishing many-to-many relationships between users and profiles.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: System initializes automatically with default admin account, allowing immediate login with "admin"/"admin" and granting full administrative permissions.
- **SC-002**: 100% of requests to `/api/v1/admin/*` endpoints without a valid JWT are rejected with 401 Unauthorized.
- **SC-003**: 100% of user profile assignments via `perfis: [id1, id2]` payload in Admin Engine mutations correctly update `usuario_perfil` records without manual SQL or custom controller code.
- **SC-004**: Redis permission check (`SISMEMBER user:{id}:permissions`) executes in sub-2ms for all protected routes.
- **SC-005**: Every login action creates a corresponding, auditable session record in `usuario_sessoes`.

## Assumptions

- Passwords are encrypted exclusively using Argon2id algorithm.
- JWT access tokens have a short lifespan (e.g. 15-60 minutes) and refresh tokens have a longer lifespan (e.g. 7 days).
- Initial database seeding can be executed via Prisma seed script or startup initialization.
