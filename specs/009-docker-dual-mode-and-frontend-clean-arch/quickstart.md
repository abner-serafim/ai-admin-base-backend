# Quickstart Validation Guide: Docker Dual-Mode & Frontend Clean Arch

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/009-docker-dual-mode-and-frontend-clean-arch/spec.md)

## 1. Development Mode Validation (Hot-Reload)

```bash
# Start development environment
docker compose up -d

# Verify services run development watchers
docker compose logs api
# Expect: NestJS in watch mode / live server

docker compose logs web
# Expect: Next.js dev server ready
```

## 2. Production Mode Validation (Immutable Standalone)

```bash
# Build and run production environment
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d

# Verify production standalone execution
docker compose -f docker-compose.prod.yml logs api
docker compose -f docker-compose.prod.yml logs web
```

## 3. Frontend Architecture Code Audit

```bash
# Search for forbidden raw fetch() calls in apps/web components/pages
grep -rn "fetch(" apps/web/src/app apps/web/src/components
# Expect: Only services/ or BFF routes perform network fetch
```
