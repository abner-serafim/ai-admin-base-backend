# Implementation Plan: Estrutura Base Backend NestJS

**Branch**: `001-estrutura-base-backend` | **Date**: 2026-08-09 | **Spec**: [spec.md](file:///home/links/dev/admin/base/specs/001-estrutura-base-backend/spec.md)

**Input**: Feature specification from `/specs/001-estrutura-base-backend/spec.md`

## Summary

Criar a infraestrutura base do backend em NestJS com Fastify, Prisma ORM (`prismaSchemaFolder`), Redis, Pino Logger, interceptores de envelope e filtro de exceção RFC 7807, estritamente conforme alinhado em `.spec/`.

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js LTS (v20+)
**Primary Dependencies**: `@nestjs/core`, `@nestjs/platform-fastify`, `@prisma/client`, `ioredis` / `@keyv/redis`, `pino`, `argon2`, `@fastify/helmet`, `@fastify/rate-limit`, `zod` / `class-validator`
**Storage**: MySQL 8.x / 9.x (Prisma ORM com Read/Write split) + Redis (Cache/RBAC/Rate-Limit)
**Testing**: Vitest (Unitários & E2E)
**Target Platform**: Linux / Docker Containerized Environment
**Project Type**: NestJS Web Service (REST API)
**Performance Goals**: Baixa latência (<50ms p95), suporte a leitura rápida no Redis em sub-milissegundo
**Constraints**: Seguir 100% dos padrões declarados na pasta `.spec/` e `AGENTS.md`

## Constitution Check

*GATE: Passed. All architectural directives in `.spec/` and project AGENTS.md rules have been validated.*

- [x] NestJS + FastifyAdapter obrigatoriamente
- [x] Prisma com `prismaSchemaFolder` habilitado (`prisma/schemas/*.prisma`)
- [x] Suporte a `DATABASE_URL_WRITE` e `DATABASE_URL_READ`
- [x] Pino logger com mascaramento de dados sensíveis e `X-Request-ID`
- [x] Exception Filter RFC 7807 e Interceptor de Envelope JSON
- [x] Argon2id para hashing e RBAC via Redis SET `user:{userId}:permissions`
- [x] Storage Abstraído com Strategy Pattern (`local` e `gcp`)
- [x] Testes unitários de Use Cases e E2E via Vitest

## Project Structure

### Documentation (this feature)

```text
specs/001-estrutura-base-backend/
├── plan.md              # Este arquivo (/speckit-plan command output)
├── research.md          # Output da Fase 0 (/speckit-plan command)
├── data-model.md        # Output da Fase 1 (/speckit-plan command)
├── quickstart.md        # Output da Fase 1 (/speckit-plan command)
├── contracts/           # Output da Fase 1 (/speckit-plan command)
│   └── api-contracts.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
.spec/                           # Especificações arquiteturais e manuais de IA
prisma/
 ├── schema.prisma              # Configuração global do Prisma (datasource e generator)
 └── schemas/                   # Schemas divididos por módulo
      └── usuarios.prisma
src/
 ├── config/                    # Parsing e validação de variáveis de ambiente (.env)
 ├── core/                      # Módulos transversais de infraestrutura
 │   ├── database/              # Extension/Client do Prisma ORM (Write/Read)
 │   ├── redis/                 # Serviço e cliente Redis
 │   ├── security/              # Guards de RBAC, JWT e Argon2id Hasher
 │   ├── storage/               # Strategy Pattern de Uploads (Local vs Cloud)
 │   └── interceptors/          # Envelope Interceptor & RFC 7807 Exception Filter
 └── modules/                   # Módulos de domínio de negócio
     └── health/                # Módulo inicial de verificação de saúde da infraestrutura
         ├── controllers/
         └── use-cases/
```

**Structure Decision**: Adoção estrita da estrutura NestJS dividida por módulos de domínio e camada `src/core/` transversal conforme `.spec/01-architecture-spec.md`.

## Complexity Tracking

> **Sem violações registradas.** A arquitetura proposta adere 100% aos padrões definidos na pasta `.spec/`.
