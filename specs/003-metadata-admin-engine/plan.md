# Implementation Plan: Metadata-Driven Admin Engine

**Branch**: `003-metadata-admin-engine` | **Date**: 2026-08-10 | **Spec**: [spec.md](file:///home/links/dev/admin/base/specs/003-metadata-admin-engine/spec.md)

**Input**: Feature specification from `/specs/003-metadata-admin-engine/spec.md`

## Summary

Implement a generic, metadata-driven administrative engine in NestJS (`src/core/admin/`) that automatically generates paginated listing, column filtering, column sorting, single record retrieval, Zod-validated creation and partial updates, and configurable soft/hard deletion endpoints for any registered entity definition without writing custom per-table controllers or DTO boilerplate.

## Technical Context

**Language/Version**: Node.js 26 (TypeScript) on Alpine 3.23  
**Primary Dependencies**: NestJS 11+, `@nestjs/platform-fastify`, `zod`, `@prisma/client`, `ioredis`, `pino`  
**Storage**: MySQL 9.7 (InnoDB) via Prisma ORM + Redis 8.10 (RBAC `SISMEMBER user:{id}:permissions`)  
**Testing**: Vitest (`npm run test`) for unit tests, Supertest for E2E HTTP verification  
**Target Platform**: Linux containerized environment (Docker Compose)  
**Project Type**: Web service (NestJS REST API polyrepo backend)  
**Performance Goals**: Sub-200ms p95 response time for paginated admin queries up to 100,000 records  
**Constraints**: RFC 7807 problem details error format, Envelope JSON response pattern (`{ success, statusCode, message, data, meta }`), Zod runtime schema generation, strict NestJS layered architecture (`controllers`, `dto`, `use-cases`, `repositories`)  
**Scale/Scope**: Generic engine capable of managing any Prisma model registered in `AdminRegistryService`.

## Constitution Check

*GATE: Passed. All architectural principles and constraints verified.*

1. **Clean Architecture / DDD Isolation**: Placed in `src/core/admin/` as an infrastructure abstraction.
2. **NestJS FastifyAdapter**: Controller uses `@nestjs/platform-fastify` HTTP contracts.
3. **Prisma ORM**: Interacts with Prisma Client dynamic delegates safely.
4. **Zod Validation**: Validates mutation payloads dynamically and formats RFC 7807 validation errors.
5. **Redis RBAC**: Enforces `@Permissions(':resource:action')` via existing `RbacGuard`.

## Project Structure

### Documentation (this feature)

```text
specs/003-metadata-admin-engine/
├── plan.md              # Implementation plan (/speckit-plan output)
├── research.md          # Phase 0 technical decisions
├── data-model.md        # Phase 1 domain entities & Zod mapping
├── quickstart.md        # Phase 1 validation scenarios
├── contracts/
│   └── admin-api.md     # Phase 1 API contract documentation
└── checklists/
    └── requirements.md  # Specification quality checklist
```

### Source Code (repository root)

```text
src/
├── core/
│   └── admin/
│       ├── interfaces/
│       │   └── admin-entity.interface.ts   # AdminEntityDefinition & AdminFieldMetadata
│       ├── registry/
│       │   └── admin-registry.service.ts   # Central entity metadata registry
│       ├── schemas/
│       │   └── zod-schema-builder.ts       # Dynamic Zod create/update/output schema builder
│       ├── repositories/
│       │   └── generic-admin.repository.ts # Generic Prisma pagination, filter, sort & soft delete
│       ├── use-cases/
│       │   ├── admin-list.use-case.ts      # Paginated list execution
│       │   ├── admin-find-one.use-case.ts  # Find single record by ID
│       │   ├── admin-create.use-case.ts    # Zod-validated creation
│       │   ├── admin-update.use-case.ts    # Zod-validated partial update
│       │   ├── admin-delete.use-case.ts    # Soft or hard deletion
│       │   └── admin-schema.use-case.ts    # Schema discovery
│       └── controllers/
│           └── admin-generic.controller.ts # REST Controller for /api/v1/admin/:resource
```

**Structure Decision**: Infrastructure engine placed under `src/core/admin/` with entity metadata definitions created per module in `src/modules/*/admin-metadata.ts`.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Dynamic Zod Schema Builder | Required to enforce Zod validation on incoming CRUD requests without creating explicit static DTO classes per table | Static DTO classes require manual boilerplate per entity |
