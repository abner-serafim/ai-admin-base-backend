# Tasks: Configuração de Ambiente Docker (Dev & Prod)

**Input**: Design documents from `/specs/002-docker-environment/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- File paths are exact and target Docker & documentation artifacts per plan.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Dockerfile initialization and base container configuration

- [x] T001 Create multi-stage `Dockerfile` with base image `node:26-alpine3.23` in `Dockerfile`
- [x] T002 [P] Create `.dockerignore` file excluding `node_modules`, `dist`, `.git`, and `.env` in `.dockerignore`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Foundation for compose environment and network configuration

- [x] T003 Configure Docker environment variables and service connections in `.env` and `.env.example`

**Checkpoint**: Foundation ready - Dockerfile and environment configuration complete.

---

## Phase 3: User Story 1 - Execução do Ambiente de Desenvolvimento (Priority: P1) 🎯 MVP

**Goal**: Permitir executar todo o ambiente de desenvolvimento (API em Node 26 + Alpine 3.23 com watch mode, MySQL 9.7 e Redis 8.10) através do comando `docker-compose up`.

**Independent Test**: Executar `docker-compose up -d` e verificar se os containers sobem e a API responde em `/health`.

### Implementation for User Story 1

- [x] T004 [US1] Create development Docker Compose configuration with `mysql:9.7`, `redis:8.10-alpine` and API watch mode in `docker-compose.yml`
- [x] T005 [P] [US1] Validate development compose startup and container connectivity via `docker-compose up -d`

**Checkpoint**: User Story 1 (MVP) is fully functional and testable independently.

---

## Phase 4: User Story 2 - Orquestração e Build de Produção (Priority: P2)

**Goal**: Permitir orquestrar o ambiente de produção isoladamente utilizando o arquivo `docker-compose.prod.yml`.

**Independent Test**: Executar `docker-compose -f docker-compose.prod.yml up -d --build` e verificar o container em execução otimizada de produção.

### Implementation for User Story 2

- [x] T006 [US2] Create production Docker Compose configuration with `.prod` suffix in `docker-compose.prod.yml`
- [x] T007 [P] [US2] Validate production compose build and container startup via `docker-compose -f docker-compose.prod.yml up -d --build`

**Checkpoint**: User Stories 1 and 2 are fully functional.

---

## Phase 5: User Story 3 - Atualização da Documentação Viva de Arquitetura (Priority: P3)

**Goal**: Atualizar as especificações de arquitetura na pasta `.spec/` e `AGENTS.md` para refletir Node 26, Alpine 3.23, MySQL 9.7, Redis 8.10 e os arquivos compose.

**Independent Test**: Verificar se os arquivos `.spec/01-architecture-spec.md` e `AGENTS.md` contêm as instruções atualizadas.

### Implementation for User Story 3

- [x] T008 [P] [US3] Update core architecture specification with Node 26, Alpine 3.23, MySQL 9.7 and Redis 8.10 in `.spec/01-architecture-spec.md`
- [x] T009 [P] [US3] Update agent instructions and Docker Compose commands in `AGENTS.md`
- [x] T010 [P] [US3] Update documentation in `docs/core/index.md` and `README.md`

**Checkpoint**: All user stories functional and documentation aligned.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validação final de saúde e limpeza

- [x] T011 Run quickstart validation guide in `specs/002-docker-environment/quickstart.md`
