# Research & Technical Decisions: Admin Session Filter & State Management

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/005-admin-session-filters/spec.md)
**Date**: 2026-08-10

## 1. Redis Key Scoping Architecture

### Decision
Store all table filter session states in Redis using double-scoped keys:
`admin:session:{resource}:{sessionId}` (e.g. `admin:session:usuarios:7f8d9afd8as908f90d0a`).

### Rationale
- Completely isolates filter states by resource/table name.
- Prevents cross-table pollution if the frontend uses a single global session ID across different views (e.g., viewing `usuarios` vs viewing `perfis`).
- Supports atomic deletion and TTL expiration per resource/session combination.

---

## 2. Session State Merging & Validation

### Decision
When query parameters are sent on `GET /api/v1/admin/:resource?session=XYZ`:
1. Retrieve existing state from Redis key `admin:session:{resource}:{XYZ}`.
2. If state exists and no new URL filters are provided, return the saved filter state.
3. If new URL filters/sort params are provided, merge them into the stored state:
   - `mergedState = { ...existingState, ...newIncomingQueryParams }`
4. Validate all filter keys against `AdminEntityMetadata.fields` to ensure only fields with `filterable !== false` or `sortable !== false` are saved.
5. Update Redis key `admin:session:{resource}:{XYZ}` with the merged state and refresh TTL (86,400 seconds / 24 hours).

---

## 3. Dedicated JSON Body Endpoints

### Decision
Expose dedicated session management endpoints on `AdminGenericController`:
- `POST /api/v1/admin/:resource/session`: Validates JSON body payload (`{ session, filter, sortBy, sortOrder, search, page, limit }`), saves to `admin:session:{resource}:{session}` in Redis, and returns the saved object.
- `GET /api/v1/admin/:resource/session`: Retrieves saved JSON filter state from Redis for `query.session`.
- `DELETE /api/v1/admin/:resource/session`: Removes key `admin:session:{resource}:{session}` from Redis.

### Rationale
- Solves URL length limits when clients apply complex multi-column filter forms.
- Allows frontends to manage filter presets and active table views declaratively via JSON APIs.
