# Feature Specification: Monorepo Legacy Files & Duplication Cleanup

**Feature Branch**: `007-monorepo-legacy-cleanup`

**Created**: 2026-08-30

**Status**: Draft

**Input**: User description: "organizar para remover todos os arquivos que não fazem mais sentido ou que estão em duplicidade com os novos ou movidos após a implementação da arquitetura Monorepo (.spec/07-monorepo.md)"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Elimination of Root Legacy Duplications (Priority: P1)

As a developer and automated CI/CD pipeline, I want all obsolete, redundant, and duplicated files in the repository root (e.g. root `src/`, root `prisma/`, root `test/`, root `Dockerfile`, `package-lock.json`, and root test configurations) removed, so that the workspace root strictly adheres to the clean Monorepo topology specified in `.spec/07-monorepo.md` without confusion, duplicate edits, or phantom artifacts.

**Why this priority**: Eliminates developer confusion and prevents tools from accidentally modifying or building stale root files instead of the active `apps/api/`, `apps/web/`, and `packages/contracts/` workspaces.

**Independent Test**: Can be tested by running `pnpm build` and `pnpm test` across all workspaces after deleting redundant root files, confirming that zero dependencies exist on root-level source directories.

**Acceptance Scenarios**:

1. **Given** the monorepo root directory, **When** examining the directory structure, **Then** legacy directories (`src/`, `prisma/`, `test/`, `dist/`) and legacy files (`Dockerfile`, `package-lock.json`, `vitest.config.ts`, `vitest.config.e2e.ts`) no longer exist at root level.
2. **Given** the repository root, **When** executing `pnpm build` and `pnpm test`, **Then** Turborepo and package scripts execute exclusively against `apps/api`, `apps/web`, and `packages/contracts` without build failures or missing file errors.

---

### User Story 2 - Workspace Cleanliness & Build Validation (Priority: P2)

As a repository maintainer, I want to verify that all workspace references, ignore files (`.gitignore`, `.dockerignore`), and documentation accurately reflect the pruned monorepo structure, ensuring consistent git status and clean docker builds.

**Why this priority**: Ensures that git status is clean, Docker build contexts remain lightweight, and CI/CD pipelines do not bundle unnecessary legacy files.

**Independent Test**: Can be tested by verifying `git status`, running `pnpm install`, and compiling all packages with `pnpm build`.

**Acceptance Scenarios**:

1. **Given** a pruned root structure, **When** executing `pnpm build` and `pnpm --filter @apps/api test`, **Then** the build and test pipelines pass with zero errors.
2. **Given** Docker build configurations, **When** building API and Web images, **Then** build contexts only include necessary workspace packages.

---

### Edge Cases

- What happens if an external tool or script still expects `prisma/schema` at the root? The root `package.json` script `db:migrate` already uses `pnpm --filter @apps/api exec prisma migrate dev`, pointing exclusively to `apps/api/prisma/schema/`.
- What happens if IDE path mappings point to root `src/`? Root `tsconfig.json` should either be removed or configured as a lightweight workspace solution to prevent IDE confusion with `apps/api/src/`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST remove legacy root-level source directory `src/` which has been superseded by `apps/api/src/`.
- **FR-002**: System MUST remove legacy root-level Prisma directory `prisma/` which has been superseded by `apps/api/prisma/`.
- **FR-003**: System MUST remove legacy root-level test directory `test/` and root test configuration files (`vitest.config.ts`, `vitest.config.e2e.ts`) which have been superseded by `apps/api/test/` and `apps/api/vitest.config.ts`.
- **FR-004**: System MUST remove legacy root `Dockerfile` which has been superseded by `apps/api/Dockerfile` and `apps/web/Dockerfile`.
- **FR-005**: System MUST remove stale `package-lock.json` and root `dist/` directory, maintaining only `pnpm-lock.yaml` and workspace-level builds.
- **FR-006**: System MUST remove or adapt root `tsconfig.json` so it does not conflict with `apps/api/tsconfig.json` or `apps/web/tsconfig.json`.
- **FR-007**: System MUST verify that `pnpm build` (Turborepo) and `pnpm test` continue to run successfully with 100% test pass rate after cleanup.

### Key Entities *(include if feature involves data)*

- **Root Monorepo Structure**: The canonical root layout containing only configuration files (`pnpm-workspace.yaml`, `turbo.json`, `package.json`, `docker-compose.yml`, `docker-compose.prod.yml`, `AGENTS.md`, `README.md`, `.gitignore`, `.dockerignore`) and top-level directories (`apps/`, `packages/`, `docs/`, `.spec/`, `.specify/`, `.agents/`).
- **Pruned Artifacts**: List of deprecated files and directories targeted for deletion.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of deprecated root-level files (`src/`, `prisma/`, `test/`, `dist/`, `Dockerfile`, `package-lock.json`, `vitest.config.ts`, `vitest.config.e2e.ts`) are completely removed from root.
- **SC-002**: Workspace build pipeline (`pnpm build`) completes with 3/3 successful packages.
- **SC-003**: Backend tests (`pnpm --filter @apps/api test`) pass 100% without reference to root source directories.

## Assumptions

- All backend implementation files, Prisma models, and test files were previously copied to `apps/api/` and verified.
- The project exclusively uses `pnpm` as the package manager and Turborepo as the task runner.
