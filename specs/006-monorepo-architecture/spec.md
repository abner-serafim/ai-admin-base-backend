# Feature Specification: Monorepo Architecture & Shared Contracts Workspace

**Feature Branch**: `006-monorepo-architecture`

**Created**: 2026-08-30

**Status**: Draft

**Input**: User description: "Transição do projeto para uma arquitetura Monorepo estruturada via pnpm workspaces e Turborepo, unificando o Backend (NestJS), o Frontend (Next.js Admin) e a camada de contratos compartilhados (@shared/contracts) com base no arquivo .spec/07-monorepo.md"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Shared Contracts as Single Source of Truth (Priority: P1)

As a full-stack developer, I want a single shared contracts library containing all domain schemas, API response envelopes, RFC 7807 error structures, and entity metadata, so that both the backend API and frontend administrative applications share 100% type-safe and synchronized data contracts without duplicate definitions.

**Why this priority**: Eliminates schema drift and runtime contract mismatches between backend services and frontend applications, providing the foundation for all unified operations.

**Independent Test**: Can be tested by defining an entity schema and response envelope in `@shared/contracts`, building the contracts package, and consuming the generated types and Zod validation schemas in both backend routes and frontend components.

**Acceptance Scenarios**:

1. **Given** a data model or entity definition in `@shared/contracts`, **When** the contracts package is compiled, **Then** CommonJS, ESM, and TypeScript declaration (`.d.ts`) artifacts are produced with complete type definitions.
2. **Given** standard API endpoints, **When** returning successful responses or error conditions, **Then** payloads conform strictly to the standardized envelope (`ApiSuccessResponse<T>`) or RFC 7807 problem details format (`ApiErrorResponse`).
3. **Given** administrative entity schemas and metadata definitions (`EntityMeta`, `FieldMeta`), **When** queried by clients, **Then** field types, validation constraints, filtering capabilities, and display labels are provided synchronously without schema drift.

---

### User Story 2 - Monorepo Workspace & Orchestration Pipeline (Priority: P2)

As a developer and DevOps engineer, I want a unified workspace orchestration pipeline managed via pnpm workspaces and Turborepo, so that builds, tests, linting, and local development servers across all apps (`api`, `web`) and packages (`contracts`) execute with dependency graph awareness, topological caching, and isolated package filters.

**Why this priority**: Accelerates CI/CD cycles and daily development by caching deterministic build outputs and enabling selective task execution per package.

**Independent Test**: Can be tested by running workspace-wide scripts (`turbo run build`, `turbo run test`, `turbo run dev`) and package-filtered commands (`pnpm --filter @shared/contracts build`, `pnpm --filter @apps/api test`), verifying that dependency builds are resolved in correct topological order.

**Acceptance Scenarios**:

1. **Given** a change made inside `@shared/contracts`, **When** triggering a build for dependent apps (`api` or `web`), **Then** Turborepo automatically builds the contracts package before building dependent applications.
2. **Given** a task executed on an unchanged package, **When** the pipeline runs again, **Then** Turborepo utilizes cached task outputs and completes near-instantly.
3. **Given** developer workflow commands, **When** executing targeted scripts with pnpm filters, **Then** commands run isolated within their respective workspace scope without polluting other packages.

---

### User Story 3 - Dynamic Admin Frontend & BFF Proxy Integration (Priority: P3)

As an administrative platform operator or frontend developer, I want the Next.js web application to leverage a Backend-for-Frontend (BFF) proxy and dynamic metadata-driven UI renderers, so that administrative interfaces automatically construct data grids and forms from backend entity metadata while keeping authentication cookies secure.

**Why this priority**: Enables rapid addition of new administrative modules through dynamic UI generation and safeguards authentication tokens via server-side HTTP-only cookies.

**Independent Test**: Can be tested by navigating to `/admin/[entity]` in the web application, verifying that the BFF proxy safely attaches the session token, retrieves metadata from the API, and renders the dynamic table and form.

**Acceptance Scenarios**:

1. **Given** an authenticated admin session, **When** the frontend makes requests to `/api/proxy/[...path]`, **Then** the BFF gateway intercepts the request, securely attaches the session token stored in httpOnly cookies, and proxies the call to the backend API.
2. **Given** an entity route accessed via `/admin/[entity]`, **When** page metadata is loaded from `/api/proxy/admin/[entity]/meta`, **Then** the dynamic data table and form components render appropriate column layouts, filters, and input fields based on `EntityMeta`.
3. **Given** data mutations or filter changes triggered from the UI, **When** queries are executed, **Then** the frontend query state engine handles caching, pagination, and invalidation seamlessly.

---

### User Story 4 - Multi-App Containerized Orchestration (Priority: P4)

As a DevOps engineer and developer, I want a multi-container Docker Compose configuration uniting Database (MySQL), Cache (Redis), Backend (API), and Frontend (Web), so that the entire monorepo stack can be spun up with identical network isolation and environment configurations in local development and production.

**Why this priority**: Guarantees zero environment drift between local development and production environments across all microservices and applications.

**Independent Test**: Can be tested by running `docker compose up -d` from the monorepo root and verifying that all services (MySQL, Redis, API, Web) start healthy and can communicate over the internal network.

**Acceptance Scenarios**:

1. **Given** a clean environment, **When** launching `docker compose up -d`, **Then** MySQL, Redis, API, and Web containers start in proper dependency order.
2. **Given** running containers, **When** Web accesses API via the internal network (`http://api:3000/api/v1`), **Then** requests resolve successfully without exposing internal backend ports to unauthorized external traffic.

---

### Edge Cases

- What happens if `@shared/contracts` fails to build due to a syntax or typing error? The root build pipeline must immediately halt and prevent dependent apps (`api`, `web`) from building or deploying broken artifacts.
- How does system handle missing or invalid entity metadata when a user visits `/admin/[unknown-entity]`? The frontend dynamic renderer must display a clear, structured not-found error state without crashing the UI.
- What happens when the BFF proxy cannot reach the internal backend service? The BFF proxy must return a standardized RFC 7807 gateway error response (`ApiErrorResponse`) with HTTP status 502/503.
- How does the workspace handle circular dependencies between packages? Turborepo and pnpm workspaces must reject circular dependency graphs during workspace resolution.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST organize the codebase into a Monorepo containing `apps/api`, `apps/web`, and `packages/contracts` under pnpm workspaces.
- **FR-002**: Package `@shared/contracts` MUST serve as the single source of truth for all Zod validation schemas, TypeScript interfaces, REST response envelopes (`ApiSuccessResponse`), RFC 7807 error envelopes (`ApiErrorResponse`), and administrative metadata (`EntityMeta`, `FieldMeta`).
- **FR-003**: Package `@shared/contracts` MUST generate Dual CJS/ESM outputs along with TypeScript declarations (`.d.ts`) through automated build tooling.
- **FR-004**: System MUST orchestrate task execution (build, dev, test, lint, clean) using Turborepo with topological dependency resolution and pipeline caching configured in `turbo.json`.
- **FR-005**: Backend (`apps/api`) MUST consume `@shared/contracts` to enforce response envelopes, validate incoming payloads, and dynamically construct database queries based on `EntityMeta`.
- **FR-006**: Frontend (`apps/web`) MUST consume `@shared/contracts` for data validation, typing, and dynamic UI rendering of admin tables and forms.
- **FR-007**: Frontend (`apps/web`) MUST provide a Backend-for-Frontend (BFF) proxy route (`/api/proxy/[...path]`) that intercepts client requests, attaches HTTP-only authentication cookies, and forwards requests to the internal backend API.
- **FR-008**: Frontend (`apps/web`) MUST implement dynamic entity administrative views (`/admin/[entity]`) driven by metadata retrieved from the backend API.
- **FR-009**: System MUST provide a unified multi-service Docker Compose configuration orchestrating MySQL, Redis, API, and Web containers with environment-specific configurations.
- **FR-010**: System MUST enforce strict package filtering rules in developer documentation and scripts, ensuring package-specific commands run with pnpm workspace filters.

### Key Entities *(include if feature involves data)*

- **ApiSuccessResponse**: Standardized REST success envelope containing status code, success flag, message, data payload, and pagination metadata.
- **ApiErrorResponse**: Standardized RFC 7807 error envelope containing status code, error type, message, request path, timestamp, and field-level validation details.
- **EntityMeta**: Administrative metadata descriptor representing a database model, including route slug, model name, title, primary key, permission prefix, and field configurations.
- **FieldMeta**: Field-level metadata descriptor defining field name, human-readable label, data type (`string`, `number`, `boolean`, `date`, `enum`, `json`), sortable/filterable/creatable/editable flags, requirement constraints, and option lists.
- **WorkspacePackage**: Configuration entity representing an application (`apps/*`) or shared library (`packages/*`) with independent package declarations and inter-workspace dependencies.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of data transfer objects (DTOs), API response envelopes, and entity metadata schemas shared between frontend and backend are imported directly from `@shared/contracts`.
- **SC-002**: Workspace build pipeline (`turbo run build`) completes successfully across all packages and apps with zero type errors.
- **SC-003**: Incremental builds with unchanged packages achieve a 90%+ build time reduction via Turborepo task caching.
- **SC-004**: Adding a new administrative entity requires zero manual frontend form/table code, rendering 100% dynamically from metadata.
- **SC-005**: Entire multi-container stack (database, cache, API, web) boots to a fully operational state within 60 seconds using `docker compose up -d`.

## Assumptions

- Developers and build systems will utilize Node.js 26 (or compatible LTS) and pnpm 9+ with Turborepo 2+.
- The existing backend codebase will be relocated to `apps/api` while maintaining Fastify, Prisma, Vitest, and Pino infrastructure.
- The web application in `apps/web` will utilize Next.js App Router, Shadcn UI, TanStack Query for server state, and Redux Toolkit for UI client state.
- Database migrations will continue to be managed via Prisma within the `apps/api` package context.
- Production deployments can build isolated container images for `apps/api` and `apps/web` referencing compiled workspace dependencies.
