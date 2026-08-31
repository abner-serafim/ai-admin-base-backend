# Implementation Plan: Docker Dual-Mode, .ENV Strategy & Frontend Clean Architecture

**Branch**: `009-docker-dual-mode-and-frontend-clean-arch` | **Date**: 2026-08-30 | **Spec**: [spec.md](file:///home/links/dev/admin/base/specs/009-docker-dual-mode-and-frontend-clean-arch/spec.md)

**Input**: Feature specification from `specs/009-docker-dual-mode-and-frontend-clean-arch/spec.md`

## Summary

Implement multi-stage Docker build targets (`development`, `builder`, `runner`) in `apps/api/Dockerfile` and `apps/web/Dockerfile`, configure development Docker Compose with mounted code volumes for live hot-reloading, separate `.env` scopes with `.env.example` templates, create a decoupled Clean Architecture services layer (`apps/web/src/services/`), modularize Redux into dedicated slices (`ui`, `adminTable`), and refactor all UI components to use the services layer.

## Technical Context

**Language/Version**: TypeScript 5.5+ / Node.js 24 Alpine / Next.js 15 App Router / NestJS 10+
**Containerization**: Docker Compose V2 with Multi-stage builds (Dev vs Prod)
**Frontend Architecture**: Clean Architecture Services (`HttpClient`, `AuthService`, `AdminService`), Modular Redux Toolkit (`ui.slice`, `admin-table.slice`), Typed Hooks

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (Library-First / Monorepo)**: PASS. Maintains `@shared/contracts` build and consumption across development and production targets.
- **Principle II (Clean Architecture)**: PASS. Completely removes raw `fetch()` from UI components into domain services.

## Project Structure

### Documentation (this feature)

```text
specs/009-docker-dual-mode-and-frontend-clean-arch/
├── plan.md              # Implementation plan
├── research.md          # Multi-stage targets & services design
├── data-model.md        # Modular Redux state & services signatures
├── quickstart.md        # Dev/Prod verification guide
└── checklists/
    └── requirements.md  # Quality checklist
```

### Source Code Changes

```text
/ (Monorepo Root)
├── docker-compose.yml              # Dev mode (target: development + volume mounts)
├── docker-compose.prod.yml         # Prod mode (target: runner + env_file)
├── apps/
│   ├── api/
│   │   ├── Dockerfile              # Targets: base, development, builder, runner
│   │   └── .env.example            # Backend env documentation
│   └── web/
│       ├── Dockerfile              # Targets: base, development, builder, runner
│       ├── .env.example            # Frontend env documentation
│       └── src/
│           ├── services/
│           │   ├── http/
│           │   │   └── http-client.ts    # HttpClient & bffClient
│           │   ├── auth/
│           │   │   ├── auth.service.ts   # AuthService
│           │   │   └── auth.types.ts
│           │   └── admin/
│           │       ├── admin.service.ts  # AdminService
│           │       └── admin.types.ts
│           ├── store/
│           │   ├── index.ts              # Modular rootStore
│           │   ├── hooks.ts              # useAppDispatch & useAppSelector
│           │   └── slices/
│           │       ├── ui/
│           │       │   ├── ui.slice.ts
│           │       │   └── ui.types.ts
│           │       └── admin-table/
│           │           ├── admin-table.slice.ts
│           │           └── admin-table.types.ts
│           ├── components/admin/
│           │   ├── dynamic-data-table.tsx # Refactored to AdminService
│           │   └── dynamic-form.tsx       # Refactored to AdminService
│           └── app/
│               ├── (auth)/login/page.tsx  # Refactored to AuthService
│               └── (admin)/layout.tsx     # Refactored to AuthService
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| None | N/A | N/A |
