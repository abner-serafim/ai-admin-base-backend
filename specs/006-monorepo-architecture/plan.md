# Implementation Plan: Monorepo Architecture & Shared Contracts Workspace

**Branch**: `006-monorepo-architecture` | **Date**: 2026-08-30 | **Spec**: [spec.md](file:///home/links/dev/admin/base/specs/006-monorepo-architecture/spec.md)

**Input**: Feature specification from `specs/006-monorepo-architecture/spec.md` and architecture blueprint `.spec/07-monorepo.md`

## Summary

Transition the codebase to a modular **Monorepo** managed via **pnpm workspaces** and **Turborepo**, establishing:
1. `@shared/contracts` (`packages/contracts`) as the single source of truth for Zod schemas, REST envelopes, RFC 7807 error structures, and admin metadata.
2. `@apps/api` (`apps/api`) consolidating the NestJS + Fastify + Prisma + Redis backend.
3. `@apps/web` (`apps/web`) housing the Next.js (App Router) + Shadcn UI admin frontend with BFF proxy and dynamic metadata-driven UI rendering.
4. Multi-container Docker Compose orchestration uniting MySQL, Redis, API, and Web.

## Technical Context

**Language/Version**: TypeScript 5.5+ / Node.js 26.x (Alpine 3.23 in Docker)

**Primary Dependencies**:
- Monorepo: `pnpm@9.x`, `turbo@2.x`, `tsup@8.x`
- Backend: NestJS 11+, `@fastify/cookie`, `@prisma/client`, `ioredis`, `zod`
- Frontend: Next.js 15+ (App Router), `tailwindcss`, `shadcn/ui`, `@tanstack/react-query`, `@reduxjs/toolkit`, `lucide-react`
- Contracts: `zod@^3.23.0`

**Storage**: MySQL 8.0/9.x (Relational Data via Prisma), Redis 7/8.x (Session & Cache)

**Testing**: Vitest (Unit & Integration) for API and Web packages

**Target Platform**: Linux / Docker Containerized Architecture (Node.js 26 Alpine)

**Project Type**: Monorepo (Web Service API + Next.js Web App + Shared Library Package)

**Performance Goals**:
- Incremental workspace builds with cached tasks < 5s
- Contracts compilation with `tsup` < 2s
- Zero redundant DTO/schema definitions across frontend and backend

**Constraints**:
- FastifyAdapter compatibility in NestJS
- Strict RFC 7807 problem details error format
- JWT in `httpOnly` secure cookies via Next.js BFF proxy

**Scale/Scope**: Unified enterprise monorepo supporting dynamic admin generation for arbitrary entities.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (Library-First / SSOT)**: PASS. All data contracts and entity metadata originate in `@shared/contracts`.
- **Principle II (Clean Architecture & Isolation)**: PASS. Strict separation between `apps/api`, `apps/web`, and `packages/contracts`.
- **Principle III (Testing & Verification)**: PASS. Vitest test runner integrated per package.
- **Principle IV (Multi-Container Orchestration)**: PASS. Docker Compose configuration coordinates all services.

## Project Structure

### Documentation (this feature)

```text
specs/006-monorepo-architecture/
├── plan.md              # Implementation plan
├── research.md          # Technical research & decisions (Phase 0)
├── data-model.md        # Entities, Envelopes & Topology (Phase 1)
├── quickstart.md        # Validation & execution guide (Phase 1)
├── checklists/
│   └── requirements.md  # Requirements quality checklist
└── contracts/           # Interface contracts (Phase 1)
    └── api-contracts.md # REST and Shared Contracts API surface
```

### Source Code (repository root)

```text
/ (Raiz do Monorepo)
├── .spec/                                   # Diretrizes imutáveis de arquitetura
├── docs/                                    # Documentação viva e indexada
├── apps/
│   ├── api/                                 # Backend: NestJS + Fastify + Prisma + Redis
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── schemas/
│   │   ├── src/
│   │   └── package.json
│   │
│   └── web/                                 # Frontend: Next.js (App Router) + Shadcn UI
│       ├── src/
│       │   ├── app/
│       │   │   ├── (auth)/
│       │   │   ├── (admin)/
│       │   │   │   └── admin/[entity]/page.tsx
│       │   │   └── api/proxy/[...path]/route.ts
│       │   ├── components/ui/
│       │   └── store/
│       └── package.json
│
├── packages/
│   └── contracts/                           # Pacote SSOT: Zod Schemas, Tipos e Metadados
│       ├── src/
│       │   ├── common/                      # Envelopes REST, RFC 7807, Paginação
│       │   ├── metadata/                    # FieldMeta, EntityMeta, Types
│       │   └── entities/                    # Schemas Zod de Usuários, Perfis, etc.
│       ├── package.json
│       └── tsconfig.json
│
├── pnpm-workspace.yaml                      # Configuração de workspaces
├── turbo.json                               # Pipeline de builds e cache
├── docker-compose.yml                       # Orquestração (MySQL, Redis, API, Web)
├── package.json                             # Dependências raiz e scripts globais
├── AGENTS.md                                # Regras para IA no contexto Monorepo
└── README.md
```

**Structure Decision**: Selected Monorepo topology using pnpm workspaces and Turborepo with `apps/*` for applications and `packages/*` for shared libraries.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Monorepo with Turborepo & pnpm | Synchronize backend and frontend models and build artifacts | Separate repos or direct copy-pasting causes schema drift and broken contracts |
| BFF Proxy in Next.js | Keep JWT tokens secure in HTTP-only cookies | Exposing tokens to client localStorage poses severe XSS security risks |
| Dual CJS/ESM build in `@shared/contracts` | Support both Node/Fastify runtime and Next.js bundlers | Single-format builds cause module resolution errors across differing bundlers |
