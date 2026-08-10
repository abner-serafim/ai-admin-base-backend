# Implementation Plan: Admin Session Filter & State Management

**Branch**: `005-admin-session-filters` | **Date**: 2026-08-10 | **Spec**: [spec.md](file:///home/links/dev/admin/base/specs/005-admin-session-filters/spec.md)

**Input**: Feature specification from `/specs/005-admin-session-filters/spec.md`

## Summary

Implement session-based table state retention in Redis for the Metadata-Driven Admin Engine (`src/core/admin/`). Allows clients to pass `?session=XYZ` on `GET /api/v1/admin/:resource` to persist and re-apply listing filters (`filter`, `sortBy`, `sortOrder`, `search`, `page`, `limit`), and provides dedicated `POST`, `GET`, and `DELETE` endpoints under `/api/v1/admin/:resource/session` to save, read, and clear session state in Redis under resource-scoped keys `admin:session:{resource}:{sessionId}`.

## Technical Context

**Language/Version**: Node.js 26 (TypeScript) on Alpine 3.23  
**Primary Dependencies**: NestJS 11+, `@nestjs/platform-fastify`, `ioredis`, `zod`  
**Storage**: Redis 8.10 (`ioredis` client) for in-memory session state persistence  
**Testing**: Vitest (`npm run test`), Supertest for E2E HTTP verification  
**Target Platform**: Linux containerized environment (Docker Compose)  
**Project Type**: Web service (NestJS REST API polyrepo backend)  
**Performance Goals**: Sub-5ms Redis session read/write execution time  
**Constraints**: Scoped key namespace `admin:session:{resource}:{sessionId}`, 24-hour TTL expiration, RFC 7807 problem details error format, Envelope JSON response pattern  

## Constitution Check

*GATE: Passed. All architectural principles and constraints verified.*

1. **Redis Key Scoping**: Keys scoped as `admin:session:{resource}:{sessionId}` to prevent cross-table pollution.
2. **Metadata Validation**: Session filter payload keys validated against `AdminEntityDefinition.fields`.
3. **Restful Endpoints**: `/api/v1/admin/:resource/session` for JSON body save/read/delete.

## Project Structure

### Documentation (this feature)

```text
specs/005-admin-session-filters/
├── plan.md              # Implementation plan (/speckit-plan output)
├── research.md          # Redis key scoping & merging logic
├── data-model.md        # AdminSessionState model & Zod DTO
├── quickstart.md        # End-to-end validation scenarios
├── contracts/
│   └── session-api.md   # Session API endpoints documentation
└── checklists/
    └── requirements.md  # Specification quality checklist
```

### Source Code (repository root)

```text
src/
└── core/
    └── admin/
        ├── services/
        │   └── admin-session.service.ts     # Redis session state CRUD & TTL management
        ├── use-cases/
        │   ├── admin-session-save.use-case.ts
        │   ├── admin-session-get.use-case.ts
        │   └── admin-session-delete.use-case.ts
        ├── controllers/
        │   └── admin-generic.controller.ts  # Updated to support ?session=XYZ and /:resource/session
        └── admin.module.ts
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Double-scoped Redis key `admin:session:{resource}:{sessionId}` | Required to isolate filter state per table when a single session ID is reused by frontend | Single global session key causes field name pollution when switching between different admin entities |
