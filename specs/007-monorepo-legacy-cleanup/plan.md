# Implementation Plan: Monorepo Legacy Files Cleanup

**Branch**: `007-monorepo-legacy-cleanup` | **Date**: 2026-08-30 | **Spec**: [spec.md](file:///home/links/dev/admin/base/specs/007-monorepo-legacy-cleanup/spec.md)

**Input**: Feature specification from `specs/007-monorepo-legacy-cleanup/spec.md`

## Summary

Safely remove deprecated, redundant, and obsolete files from the root directory (`src/`, `prisma/`, `test/`, `dist/`, `Dockerfile`, `package-lock.json`, `tsconfig.json`, `vitest.config.ts`, `vitest.config.e2e.ts`) following successful migration to `apps/api/`, `apps/web/`, and `packages/contracts/`.

## Technical Context

**Language/Version**: TypeScript 5.5+ / Node.js 24/26
**Primary Dependencies**: `pnpm@9.x`, `turbo@2.x`
**Project Type**: Monorepo Cleanup & Standardization

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I (Library-First / Monorepo Topoloy)**: PASS. Adheres 100% to `.spec/07-monorepo.md`.
- **Principle II (Clean Workspace)**: PASS. Removes duplicate and phantom files.

## Project Structure

### Pruning Plan (Deletions from Root)
- `src/` → Delete (active at `apps/api/src/`)
- `prisma/` → Delete (active at `apps/api/prisma/`)
- `test/` → Delete (active at `apps/api/test/`)
- `dist/` → Delete (built per workspace)
- `Dockerfile` → Delete (active at `apps/api/Dockerfile` and `apps/web/Dockerfile`)
- `package-lock.json` → Delete (using `pnpm-lock.yaml`)
- `tsconfig.json` → Delete (active at `apps/api/tsconfig.json`, `apps/web/tsconfig.json`, `packages/contracts/tsconfig.json`)
- `vitest.config.ts` & `vitest.config.e2e.ts` → Delete (active at `apps/api/`)

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| None | N/A | N/A |
