# Quickstart & End-to-End Validation Guide: Auth & Admin Sync

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/004-user-auth-admin-sync/spec.md)
**Date**: 2026-08-10

## 1. Prerequisites

Ensure containerized services are running and database schema migration is applied:
```bash
docker compose up -d
docker compose exec api npx prisma migrate dev --name init-sessions-seed
```

---

## 2. Validation Scenarios

### Scenario 1: Initial Admin Seed Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login": "admin", "senha": "admin"}'
```
**Expected Outcome**: Returns HTTP 200 OK with `accessToken`, `refreshToken`, and user object. Session entry is recorded in `usuario_sessoes`.

---

### Scenario 2: Unauthenticated Admin Engine Request
```bash
curl -X GET http://localhost:3000/api/v1/admin/usuarios
```
**Expected Outcome**: Returns HTTP 401 Unauthorized.

---

### Scenario 3: Authenticated Admin Engine Request with RBAC Permission
```bash
curl -X GET http://localhost:3000/api/v1/admin/usuarios \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```
**Expected Outcome**: Returns HTTP 200 OK with paginated users list.

---

### Scenario 4: User Creation with Profile Synchronization (`perfis: [1]`)
```bash
curl -X POST http://localhost:3000/api/v1/admin/usuarios \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Operador",
    "login": "operador",
    "email": "operador@empresa.com",
    "senha": "senhaSegura123",
    "perfis": [1]
  }'
```
**Expected Outcome**: Returns HTTP 201 Created. User is created and junction table `usuario_perfil` contains `(usuarioId, perfilId: 1)`. User permissions are synced to Redis.
