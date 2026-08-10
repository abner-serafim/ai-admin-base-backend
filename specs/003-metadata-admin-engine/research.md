# Research & Technical Decisions: Metadata-Driven Admin Engine

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/003-metadata-admin-engine/spec.md)
**Date**: 2026-08-10

## 1. Dynamic Zod Schema Generation for Input/Output

### Decision
Generate runtime `z.ZodObject` instances directly from `AdminFieldMetadata[]` array definitions at registry initialization time.

### Rationale
- Allows runtime validation without code compilation or code generation steps.
- Native integration with NestJS exception filters for RFC 7807 formatting.
- `createSchema` is created using `z.object({...})` mapping field types (string, number, boolean, date, enum, select).
- `updateSchema` is created using `createSchema.partial()`.
- Outgoing response validation can sanitize and strip hidden or non-whitelisted fields before returning to clients.

### Alternatives Considered
- **`class-validator` + `class-transformer`**: Requires static TypeScript classes per entity, which breaks the requirement of zero boilerplate per table.
- **JSON Schema validator (Ajv)**: Harder to combine with custom TypeScript validation functions and NestJS ecosystem compared to Zod.

---

## 2. Generic Prisma Repository Delegate Access

### Decision
Utilize Prisma Client dynamic delegate lookup: `prisma[modelName]` (e.g. `this.prisma[entity.modelName].findMany(...)`).

### Rationale
- Prisma Client instances expose model delegates matching lowercase/camelCase model names dynamically.
- Permits generic paginated queries with `skip`, `take`, `where` (constructed dynamically from `filter[col]` and `search`), and `orderBy` (constructed from `sortBy` and `sortOrder`).
- Soft deletion filtering automatically appends `where: { deletadoEm: null }` (or `inativo: false`) for soft-deleted entities.

### Alternatives Considered
- **Raw SQL Execution (`prisma.$queryRaw`)**: Loses Prisma type safety, column mapping, and database abstraction benefits.
- **Static Repositories per Entity**: Defeats the metadata-driven architectural requirement.

---

## 3. Generic HTTP Controller & Route Parameters in NestJS

### Decision
Expose a single generic Fastify-backed NestJS Controller with route pattern `/api/v1/admin/:resource` and `/api/v1/admin/:resource/:id`.

### Rationale
- NestJS path parameters (`@Param('resource')`) allow capturing the target administrative entity slug.
- The controller uses `AdminRegistryService.getEntity(resource)` to resolve entity metadata and dispatch to generic use cases.
- Enables single-point authorization checking and standardized metric logging.

### Alternatives Considered
- **Dynamic NestJS Controller Class Synthesizer (`ModuleRef`)**: Overly complex and unnecessary when route parameter routing achieves the exact same API signature cleanly.

---

## 4. RBAC Permission Resolution via Redis

### Decision
Extract `permissionPrefix` from entity metadata and evaluate dynamic permissions: `${permissionPrefix}:${action}` (e.g., `PRODUTOS:list`, `PRODUTOS:create`, `PRODUTOS:update`, `PRODUTOS:delete`, `PRODUTOS:view`).

### Rationale
- Seamless integration with existing `RbacGuard` and Redis `SISMEMBER user:{userId}:permissions "RESOURCE:ACTION"` mechanism defined in `.spec/03-api-contracts.md`.
- Requires zero custom guard changes.

---

## 5. Deletion Strategy (Soft Delete vs Hard Delete)

### Decision
Support `deleteMode: 'soft' | 'hard'` in entity metadata.
- **Soft Delete**: Executes `prisma[modelName].update({ where: { id }, data: { deletadoEm: new Date(), inativo: true, deletadoPor: userId } })`.
- **Hard Delete**: Executes `prisma[modelName].delete({ where: { id } })`.

### Rationale
- Protects critical business data by default (soft delete) while supporting transient/junction administrative tables (hard delete).
