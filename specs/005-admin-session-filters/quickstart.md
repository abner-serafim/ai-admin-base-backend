# Quickstart & End-to-End Validation Guide: Admin Session Filters

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/005-admin-session-filters/spec.md)
**Date**: 2026-08-10

## Validation Scenarios

### Scenario 1: Post Filter State via JSON Body
```bash
curl -X POST http://localhost:3000/api/v1/admin/usuarios/session \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "session": "sess-table-123",
    "filter": { "inativo": false },
    "sortBy": "nome",
    "sortOrder": "asc"
  }'
```
**Expected Outcome**: Returns HTTP 200 OK confirming state saved under key `admin:session:usuarios:sess-table-123`.

---

### Scenario 2: Query Listing using Saved Session ID (0 URL filters)
```bash
curl -X GET http://localhost:3000/api/v1/admin/usuarios?session=sess-table-123 \
  -H "Authorization: Bearer $TOKEN"
```
**Expected Outcome**: Returns paginated users filtered by `inativo=false` and sorted by `nome` ascending automatically from Redis.

---

### Scenario 3: Verify Resource Scoping Isolation
```bash
curl -X GET http://localhost:3000/api/v1/admin/perfis?session=sess-table-123 \
  -H "Authorization: Bearer $TOKEN"
```
**Expected Outcome**: Returns default unfiltered profiles list because the key `admin:session:perfis:sess-table-123` is distinct from `admin:session:usuarios:sess-table-123`.

---

### Scenario 4: Delete Session State
```bash
curl -X DELETE "http://localhost:3000/api/v1/admin/usuarios/session?session=sess-table-123" \
  -H "Authorization: Bearer $TOKEN"
```
**Expected Outcome**: Deletes key `admin:session:usuarios:sess-table-123`. Subsequent requests with `session=sess-table-123` revert to default query execution.
