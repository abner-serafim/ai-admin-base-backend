# Tasks: Estrutura Base Backend NestJS

**Input**: Design documents from `/specs/001-estrutura-base-backend/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- File paths are exact and target NestJS/Fastify/Prisma/Redis structure per plan.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Initialize NestJS project with Fastify adapter dependencies in `package.json`
- [ ] T002 Configure TypeScript and build scripts in `tsconfig.json` and `package.json`
- [ ] T003 [P] Configure Vitest test runner setup in `vitest.config.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T004 Setup environment configuration schema and validation in `src/config/env.config.ts`
- [ ] T005 [P] Setup Prisma ORM global configuration and folder structure in `prisma/schema.prisma`
- [ ] T006 [P] Create base schema model for users and roles in `prisma/schemas/usuarios.prisma`
- [ ] T007 Implement Prisma Database Core module with Read/Write connection pooling in `src/core/database/prisma.service.ts` and `src/core/database/database.module.ts`
- [ ] T008 [P] Implement Redis Core module and client service in `src/core/redis/redis.service.ts` and `src/core/redis/redis.module.ts`
- [ ] T009 Implement Pino structured logger with sensitive data redaction and `X-Request-ID` propagation in `src/core/logger/logger.module.ts`
- [ ] T010 Implement Global Exception Filter adhering to RFC 7807 (Problem Details) in `src/core/interceptors/http-exception.filter.ts`
- [ ] T011 Implement Global Response Interceptor adhering to JSON Envelope Pattern in `src/core/interceptors/transform.interceptor.ts`
- [ ] T012 Configure Fastify security headers via `@fastify/helmet` and rate limiting via `@fastify/rate-limit` with Redis in `src/main.ts`

**Checkpoint**: Foundation ready - core infrastructure and modules complete.

---

## Phase 3: User Story 1 - Inicialização do Servidor e Health Checks (Priority: P1) 🎯 MVP

**Goal**: Permitir inicializar a aplicação e verificar a saúde e conectividade dos serviços de infraestrutura (MySQL e Redis) via `/health`.

**Independent Test**: Iniciar a aplicação e realizar `GET /health`, recebendo HTTP 200 OK com status dos serviços `database` e `redis`.

### Implementation for User Story 1

- [ ] T013 [P] [US1] Create Health Check Use Case to test DB and Redis connectivity in `src/modules/health/use-cases/check-health.use-case.ts`
- [ ] T014 [US1] Create Health Controller exposing `GET /health` in `src/modules/health/controllers/health.controller.ts`
- [ ] T015 [US1] Register Health Module in main application module in `src/modules/health/health.module.ts` and `src/app.module.ts`
- [ ] T016 [P] [US1] Create unit tests for CheckHealthUseCase in `src/modules/health/use-cases/check-health.use-case.spec.ts`

**Checkpoint**: User Story 1 (MVP) is fully functional and testable independently.

---

## Phase 4: User Story 2 - Tratamento Uniforme de Exceções e Respostas Padrão (Priority: P2)

**Goal**: Garantir que 100% das respostas de sucesso e falha sigam os padrões Envelope JSON e RFC 7807 com o cabeçalho `X-Request-ID`.

**Independent Test**: Enviar requisição para rota 404 ou provocar erro e validar retorno no padrão RFC 7807 contendo `X-Request-ID`.

### Implementation for User Story 2

- [ ] T017 [US2] Enhance `http-exception.filter.ts` to map validation errors into RFC 7807 `details` array in `src/core/interceptors/http-exception.filter.ts`
- [ ] T018 [US2] Create unit tests for Exception Filter and Envelope Interceptor in `src/core/interceptors/http-exception.filter.spec.ts`
- [ ] T019 [P] [US2] Create E2E integration test for error handling and correlation header in `test/e2e/error-handling.e2e-spec.ts`

**Checkpoint**: User Stories 1 and 2 are fully functional and testable.

---

## Phase 5: User Story 3 - Proteção de Infraestrutura e Segurança Base (Priority: P3)

**Goal**: Aplicar sanitização de payload de entrada (`ValidationPipe`), suporte a RBAC em memória e rate limiting.

**Independent Test**: Enviar payload contendo campos não permitidos e verificar rejeição HTTP 400 Bad Request.

### Implementation for User Story 3

- [ ] T020 [US3] Configure strict global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`) in `src/main.ts`
- [ ] T021 [P] [US3] Implement Argon2id Hasher service in `src/core/security/hasher.service.ts`
- [ ] T022 [P] [US3] Implement RBAC Redis Guard (`SISMEMBER user:{userId}:permissions`) and `@Permissions` decorator in `src/core/security/rbac.guard.ts` and `src/core/security/permissions.decorator.ts`
- [ ] T023 [P] [US3] Create E2E integration test for payload validation and rate limit in `test/e2e/security-validation.e2e-spec.ts`

**Checkpoint**: All user stories functional and protected.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Documentação, validação e finalização

- [ ] T024 [P] Update module documentation in `docs/core/index.md` and `docs/modules/index.md` per `AGENTS.md` rules
- [ ] T025 Execute end-to-end quickstart validation guide in `specs/001-estrutura-base-backend/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
- **Polish (Final Phase)**: Depends on all user stories completion

### Parallel Opportunities

- T003, T005, T006, T008 can be executed in parallel during Setup & Foundational phases.
- T013, T016 can run in parallel during User Story 1.
- T021, T022, T023 can run in parallel during User Story 3.
