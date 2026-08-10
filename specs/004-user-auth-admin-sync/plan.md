# Implementation Plan: User Auth, Session & Admin Engine Integration

**Branch**: `004-user-auth-admin-sync` | **Date**: 2026-08-10 | **Spec**: [spec.md](file:///home/links/dev/admin/base/specs/004-user-auth-admin-sync/spec.md)

**Input**: Feature specification from `/specs/004-user-auth-admin-sync/spec.md`

## Summary

Integrate `Usuario` and `Perfil` into the Metadata-Driven Admin Engine with automatic `usuario_perfil` junction synchronization on array input `perfis: number[]`. Implement initial database seeding (Admin user, Administrador profile, permissions, real-time Redis sync), create the `UsuarioSession` data model, implement `AuthModule` (`login`, `refresh_token`, `logout`), and secure all Admin Engine endpoints with `JwtAuthGuard` and Redis `RbacGuard`.

## Technical Context

**Language/Version**: Node.js 26 (TypeScript) on Alpine 3.23  
**Primary Dependencies**: NestJS 11+, `@nestjs/platform-fastify`, `@nestjs/jwt`, `argon2`, `zod`, `@prisma/client`, `ioredis`  
**Storage**: MySQL 9.7 (InnoDB) via Prisma ORM + Redis 8.10 (RBAC & permissions cache)  
**Testing**: Vitest (`npm run test`), Supertest for E2E authentication & CRUD testing  
**Target Platform**: Linux containerized environment (Docker Compose)  
**Project Type**: Web service (NestJS REST API polyrepo backend)  
**Performance Goals**: Sub-2ms Redis RBAC permission checks, sub-200ms login & admin CRUD operations  
**Constraints**: RFC 7807 problem details error format, Envelope JSON response pattern, Argon2id hashing, strict NestJS layered architecture  

## Constitution Check

*GATE: Passed. All architectural principles and constraints verified.*

1. **Prisma `prismaSchemaFolder`**: Add `UsuarioSession` model to `prisma/schema/usuarios.prisma`.
2. **Security**: Argon2id for passwords, stateless JWT payload (`{ sub, email }`), permissions loaded in Redis (`user:{id}:permissions`).
3. **Admin Engine Integration**: Extend `GenericAdminRepository` to handle array relationship syncing (`perfis`).
4. **Auth Routes**: Expose `/api/v1/auth/login`, `/api/v1/auth/refresh_token`, `/api/v1/auth/logout`.

## Project Structure

### Documentation (this feature)

```text
specs/004-user-auth-admin-sync/
├── plan.md              # Implementation plan (/speckit-plan output)
├── research.md          # Technical decisions & Prisma model design
├── data-model.md        # Prisma models & Admin Metadata specs
├── quickstart.md        # End-to-end validation scenarios
├── contracts/
│   └── auth-api.md      # Auth API endpoints documentation
└── checklists/
    └── requirements.md  # Specification quality checklist
```

### Source Code (repository root)

```text
prisma/
└── schema/
    └── usuarios.prisma             # Added UsuarioSession model

src/
├── core/
│   ├── admin/
│   │   ├── repositories/
│   │   │   └── generic-admin.repository.ts  # Extended with junction sync (perfis) & Redis permission sync
│   │   └── controllers/
│   │       └── admin-generic.controller.ts  # Protected with JwtAuthGuard & RbacGuard
│   └── security/
│       ├── jwt-auth.guard.ts                 # JWT Bearer Authentication Guard
│       └── argon2-hasher.service.ts          # Argon2id Password Hasher
├── modules/
    ├── auth/
    │   ├── controllers/
    │   │   └── auth.controller.ts            # login, refresh_token, logout
    │   ├── use-cases/
    │   │   ├── login.use-case.ts
    │   │   ├── refresh-token.use-case.ts
    │   │   └── logout.use-case.ts
    │   └── auth.module.ts
    ├── usuarios/
    │   └── usuario.metadata.ts               # Admin metadata for Usuario
    └── perfis/
        └── perfil.metadata.ts                # Admin metadata for Perfil
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Junction table auto-sync in GenericAdminRepository | Required to seamlessly sync `usuario_perfil` when `perfis: [1, 2]` is passed to Admin Engine | Custom controllers per entity violate Admin Engine zero-boilerplate architecture |
