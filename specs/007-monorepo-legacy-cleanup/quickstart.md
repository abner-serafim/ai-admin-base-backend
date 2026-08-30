# Quickstart Validation Guide: Monorepo Legacy Files Cleanup

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/007-monorepo-legacy-cleanup/spec.md)

## Validation Commands

```bash
# 1. Verify root directory is clean of legacy source folders
ls -la

# Expected: No src/, prisma/, test/, dist/, Dockerfile, package-lock.json in root

# 2. Build contracts
pnpm --filter @shared/contracts build

# 3. Build all workspace applications
pnpm build

# 4. Run API test suite
pnpm --filter @apps/api test
```
