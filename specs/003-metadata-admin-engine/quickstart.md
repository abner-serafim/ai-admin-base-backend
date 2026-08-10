# Quickstart & End-to-End Validation Guide: Metadata-Driven Admin Engine

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/003-metadata-admin-engine/spec.md)
**Date**: 2026-08-10

## 1. Environment & Prerequisites

Ensure the docker services (MySQL & Redis) are active:
```bash
docker compose up -d
```

---

## 2. Registering an Entity Metadata Definition

Create a metadata definition file for an administrative entity (e.g. `Categoria`):

```typescript
// src/modules/categorias/categoria.metadata.ts
import { AdminEntityDefinition } from '@/core/admin/interfaces/admin-entity.interface';

export const CategoriaAdminMetadata: AdminEntityDefinition = {
  resource: 'categorias',
  modelName: 'categoria',
  title: 'Gestão de Categorias',
  permissionPrefix: 'CATEGORIAS',
  deleteMode: 'soft',
  fields: [
    { name: 'id', label: 'ID', type: 'number', primaryKey: true, readOnly: true, sortable: true },
    { name: 'nome', label: 'Nome da Categoria', type: 'string', required: true, sortable: true, searchable: true, filterable: true },
    { name: 'descricao', label: 'Descrição', type: 'string', required: false },
    { name: 'ativo', label: 'Ativo', type: 'boolean', required: true, filterable: true }
  ]
};
```

Register `CategoriaAdminMetadata` in `AdminRegistryService`.

---

## 3. End-to-End Validation Scenarios

### Scenario 1: Metadata Schema Discovery
```bash
curl -X GET http://localhost:3000/api/v1/admin/categorias/schema \
  -H "Authorization: Bearer $TOKEN"
```
**Expected Outcome**: Returns complete field specification JSON array with types, labels, filter/sort capabilities.

---

### Scenario 2: Create Record with Zod Validation
```bash
curl -X POST http://localhost:3000/api/v1/admin/categorias \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome": "Eletrônicos", "ativo": true}'
```
**Expected Outcome**: Returns HTTP 201 Created with standard Envelope JSON `{ success: true, statusCode: 201, data: { id: 1, nome: "Eletrônicos", ... } }`.

---

### Scenario 3: Validation Error Triggers RFC 7807 Error Response
```bash
curl -X POST http://localhost:3000/api/v1/admin/categorias \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome": 12345, "ativo": "invalid-boolean"}'
```
**Expected Outcome**: Returns HTTP 400 Bad Request with RFC 7807 JSON detailing `field` issues.

---

### Scenario 4: Paginated List with Sorting and Column Filter
```bash
curl -X GET "http://localhost:3000/api/v1/admin/categorias?page=1&limit=10&sortBy=nome&sortOrder=asc&filter\[ativo\]=true" \
  -H "Authorization: Bearer $TOKEN"
```
**Expected Outcome**: Returns paginated record list sorted by `nome` ascending, containing only records matching `ativo = true`.

---

### Scenario 5: Soft Delete Record
```bash
curl -X DELETE http://localhost:3000/api/v1/admin/categorias/1 \
  -H "Authorization: Bearer $TOKEN"
```
**Expected Outcome**: Returns HTTP 200 OK confirming deletion. Subsequent list queries exclude ID 1.

---

## 4. Automated Testing Commands

```bash
# Run unit tests for Admin Engine Use Cases and Zod Schema Builder
docker compose exec api npm run test -- src/core/admin

# Run E2E tests for Admin Engine APIs
docker compose exec api npm run test:e2e -- test/admin-engine.e2e-spec.ts
```
