# Research & Technical Decisions: User Auth, Sessions & Admin Sync

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/004-user-auth-admin-sync/spec.md)
**Date**: 2026-08-10

## 1. Prisma Schema Extension: `UsuarioSession`

### Decision
Add `UsuarioSession` model to `prisma/schema/usuarios.prisma`:
```prisma
model UsuarioSession {
  id        Int      @id @default(autoincrement())
  usuarioId Int      @map("usuario_id")
  tokenHash String   @map("token_hash") @db.VarChar(255)
  ip        String?  @db.VarChar(45)
  userAgent String?  @map("user_agent") @db.VarChar(255)
  loginEm   DateTime @default(now()) @map("login_em")
  expiraEm  DateTime @map("expira_em")
  ativo     Boolean  @default(true)

  usuario   Usuario  @relation(fields: [usuarioId], references: [id], onDelete: Cascade)

  @@map("usuario_sessoes")
  @@index([usuarioId])
  @@index([tokenHash])
}
```

### Rationale
- Stores full audit details (IP, user agent, login timestamp, expiration).
- Allows revoking specific user sessions on logout or security invalidation.

---

## 2. Junction Table (`usuario_perfil`) Synchronization in Admin Engine

### Decision
Extend `GenericAdminRepository` create and update methods to detect junction array fields (e.g. `perfis: number[]` on `Usuario`).

When `perfis` is present:
1. Strip `perfis` from main model payload.
2. Persist `Usuario` record.
3. In a Prisma transaction:
   - For update: Delete existing `UsuarioPerfil` records for `usuarioId`.
   - Insert new `UsuarioPerfil` records for each profile ID in `perfis`.
4. Trigger real-time Redis permissions refresh for `user:{userId}:permissions`.

### Rationale
- Completely automated junction syncing without breaking generic admin repository abstraction.
- Guarantees immediate permission updates in Redis.

---

## 3. Seed Execution & Initial Administrator Credentials

### Decision
Implement Prisma seed script (`prisma/seed.ts`) and automatic startup verification in NestJS.
- Hashes initial password `"admin"` using `Argon2id`.
- Creates `Perfil` ID 1: `"Administrador"` with full permissions array:
  `["USUARIO:menu", "USUARIO:list", "USUARIO:create", "USUARIO:update", "USUARIO:view", "USUARIO:delete", "PERFIL:menu", "PERFIL:list", "PERFIL:create", "PERFIL:update", "PERFIL:view", "PERFIL:delete"]`.
- Creates `Usuario` ID 1: nome `"Admin"`, login `"admin"`, email `"admin@admin.com"`.
- Creates `UsuarioPerfil`: `usuarioId: 1, perfilId: 1`.
- Populates Redis key `user:1:permissions` with the permissions set.

---

## 4. JWT Guard & Protection of Admin Engine Routes

### Decision
Create `JwtAuthGuard` in `src/core/security/jwt-auth.guard.ts` using `@nestjs/passport` / `jwt` verify.
Apply `JwtAuthGuard` globally to `AdminGenericController` routes in `src/core/admin/controllers/admin-generic.controller.ts`.

### Rationale
- All `/api/v1/admin/*` endpoints strictly require `Authorization: Bearer <token>`.
- `JwtAuthGuard` extracts `{ sub: userId, email }` and attaches to `req.user`.
- `RbacGuard` runs subsequently and checks `SISMEMBER user:{userId}:permissions "RESOURCE:ACTION"` in Redis.
