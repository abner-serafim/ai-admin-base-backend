# Feature Specification: Admin Session Filter & State Management

**Feature Branch**: `005-admin-session-filters`

**Created**: 2026-08-10

**Status**: Draft

**Input**: User description: "Atualizar o Admin Engine de forma a aceitar um parâmetro 'session' (ex: /api/v1/admin/:resource?session=7f8d9afd8as908f90d0a). O valor de 'session' salva e recupera os filtros, ordenação e opções de listagem no Redis. Se eu definir filtros na primeira chamada, na segunda chamada com a mesma session os filtros e regras anteriores são mantidos. Também deve haver um endpoint POST para enviar os filtros/ordenação por corpo JSON e salvar na sessão, um GET para buscar os dados da sessão armazenados no backend, e opção de reset da sessão."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Session-Based Listing State Retention (Priority: P1)

As an administrative user navigating complex data tables, I want to pass a session identifier (`session=XYZ`) when querying resource listings, so that the system automatically stores and re-applies my active column filters, search query, sorting order, and pagination parameters from Redis across consecutive requests without requiring me to resend query strings repeatedly.

**Why this priority**: Solves URL query string bloating when managing dozens of active table filters and maintains user UI state seamlessly across page reloads and navigation.

**Independent Test**: Can be tested by invoking `GET /api/v1/admin/usuarios?session=sess-123&filter[inativo]=false&sortBy=nome` once, and then performing a subsequent `GET /api/v1/admin/usuarios?session=sess-123` with no URL filters; verifying that the returned data is filtered by `inativo=false` and sorted by `nome`.

**Acceptance Scenarios**:

1. **Given** a listing request to `GET /api/v1/admin/:resource?session=ABC&filter[status]=ATIVO`, **When** the query executes, **Then** the system filters the results by `status=ATIVO` and persists the state (`filter`, `sortBy`, `sortOrder`, `search`, `page`, `limit`) in Redis under key `admin:session:{resource}:{ABC}` with a configurable expiration TTL.
2. **Given** a subsequent request to `GET /api/v1/admin/:resource?session=ABC` without query parameters, **When** executed, **Then** the system retrieves the saved session state from Redis and executes the listing query using the stored filters and sort preferences.
3. **Given** a request to `GET /api/v1/admin/:resource?session=ABC&filter[categoriaId]=5`, **When** new query parameters are provided with an existing session ID, **Then** the system merges/updates the stored state in Redis and applies the updated filter set.

---

### User Story 2 - Dedicated Endpoint to Save & Read Session Filter State via JSON Body (Priority: P2)

As a frontend application or complex DataGrid component, I want a dedicated `POST` endpoint to send complex filter/sort objects in an HTTP JSON body and a dedicated `GET` endpoint to retrieve the stored session state, so that large filter payloads (with dozens of fields) do not exceed URL length limits.

**Why this priority**: Enables clean, robust frontend integration for advanced filter dialogs and multi-column filter forms that exceed GET query string limits.

**Independent Test**: Can be tested by sending `POST /api/v1/admin/usuarios/session` with body `{ "session": "sess-456", "filter": { "inativo": false }, "sortBy": "nome", "sortOrder": "asc" }`, and then calling `GET /api/v1/admin/usuarios/session?session=sess-456` to inspect the stored state.

**Acceptance Scenarios**:

1. **Given** a payload containing `{ "session": "sess-456", "filter": { ... }, "sortBy": "criadoEm" }`, **When** submitting `POST /api/v1/admin/:resource/session`, **Then** the system validates the fields against entity metadata, saves the state to Redis, and returns confirmation.
2. **Given** an existing session ID, **When** invoking `GET /api/v1/admin/:resource/session?session=sess-456`, **Then** the system returns the JSON representation of the saved filter/sort state stored in Redis.

---

### User Story 3 - Session Reset & TTL Management (Priority: P3)

As a user or administrative client, I want the ability to explicitly clear/reset a stored filter session or let stale sessions expire automatically in Redis, so that table filters can be reset to default states.

**Why this priority**: Prevents stale filter lock-in and manages Redis memory usage.

**Independent Test**: Can be tested by invoking `DELETE /api/v1/admin/usuarios/session?session=sess-456`, verifying that subsequent GET calls with `session=sess-456` revert to default unfiltered list queries.

**Acceptance Scenarios**:

1. **Given** a saved filter session in Redis, **When** submitting `DELETE /api/v1/admin/:resource/session?session=sess-456`, **Then** the system deletes the session key from Redis and returns confirmation.
2. **Given** a saved session key in Redis, **When** no requests access the session before the TTL expires (e.g. 24 hours), **Then** Redis automatically evicts the key.

---

### Edge Cases

- What happens when a user passes a `session` ID for a resource (e.g. `usuarios`), but the stored session state contains a column name that no longer exists in entity metadata?
- How does the system handle concurrent updates to the same session ID from different browser tabs?
- What happens if the `POST /api/v1/admin/:resource/session` request body contains non-filterable or invalid field names?
- How are empty string filter values or `null` resets handled in session updates?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST accept an optional `session` string parameter (in query string or request header) on `GET /api/v1/admin/:resource` endpoints.
- **FR-002**: System MUST store and retrieve administrative listing query states (containing `filter`, `sortBy`, `sortOrder`, `search`, `page`, `limit`) in Redis under key namespace `admin:session:{resource}:{sessionId}`.
- **FR-003**: System MUST automatically merge new query parameters with existing Redis session state when both are present.
- **FR-004**: System MUST provide a dedicated `POST /api/v1/admin/:resource/session` endpoint allowing clients to submit complex filter state payloads in JSON body.
- **FR-005**: System MUST provide a dedicated `GET /api/v1/admin/:resource/session` endpoint returning the stored JSON session state from Redis for a given `session` parameter.
- **FR-006**: System MUST provide a dedicated `DELETE /api/v1/admin/:resource/session` endpoint to delete the stored session state from Redis.
- **FR-007**: System MUST configure a default Time-To-Live (TTL) expiration (e.g. 24 hours) on all Redis session keys.
- **FR-008**: System MUST validate all fields in saved session states against entity metadata to ensure non-filterable or invalid fields are stripped.

### Key Entities

- **Admin Session State**: In-memory Redis object containing listing parameters (`filter: Record<string, any>`, `sortBy: string`, `sortOrder: 'asc' | 'desc'`, `search: string`, `page: number`, `limit: number`) associated with a specific resource and session ID.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Submitting a listing request with `session=XYZ` and URL filters persists the state in Redis, allowing subsequent `GET /api/v1/admin/:resource?session=XYZ` calls to return identically filtered results with 0 URL filter parameters.
- **SC-002**: `POST /api/v1/admin/:resource/session` stores complex JSON filter bodies in Redis in under 5ms.
- **SC-003**: Executing `DELETE /api/v1/admin/:resource/session` removes the Redis key immediately, resetting table queries to default state.
- **SC-004**: 100% of stored session fields are validated against entity metadata before execution, preventing invalid SQL/Prisma query errors.

## Assumptions

- Session IDs are generated client-side (e.g., UUIDs or random hash strings) or returned by `POST /api/v1/admin/:resource/session`.
- Session state TTL defaults to 86,400 seconds (24 hours).
- Access to session filter endpoints is protected by the same JWT and RBAC guards as the main resource routes.
