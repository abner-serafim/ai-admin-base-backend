# Data Model & Domain Entities: Monorepo Architecture & Contracts

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/006-monorepo-architecture/spec.md)
**Status**: Completed

## 1. REST Envelope Contracts

### `ApiSuccessResponse<T>`
Standardized envelope returned by all successful API and BFF responses.

| Field | Type | Required | Description |
|---|---|---|---|
| `success` | `true` | Yes | Constant boolean discriminator |
| `statusCode` | `number` | Yes | HTTP status code (200, 201, etc.) |
| `message` | `string` | Yes | Human-readable outcome summary |
| `data` | `T` | Yes | Generic response payload |
| `meta` | `Object` | Optional | Pagination & audit metadata |
| `meta.page` | `number` | Optional | Current page number |
| `meta.limit` | `number` | Optional | Page item limit |
| `meta.total` | `number` | Optional | Total count of items matching filter |
| `meta.totalPages` | `number` | Optional | Total computed pages |
| `meta.timestamp` | `string` | Optional | ISO-8601 server timestamp |

### `ApiErrorResponse` (RFC 7807 Compliant)
Standardized error envelope returned on validation, authentication, authorization, or internal server errors.

| Field | Type | Required | Description |
|---|---|---|---|
| `success` | `false` | Yes | Constant boolean discriminator |
| `statusCode` | `number` | Yes | HTTP error status code (400, 401, 403, 404, 500) |
| `error` | `string` | Yes | Standard error name (e.g. `Bad Request`, `Not Found`) |
| `message` | `string` | Yes | Descriptive explanation of error |
| `details` | `Array<{ field: string, issue: string }>` | Optional | Detailed field-level validation errors |
| `path` | `string` | Yes | Request URL path where error occurred |
| `timestamp` | `string` | Yes | ISO-8601 server timestamp |

---

## 2. Dynamic Administrative Metadata

### `FieldType`
```typescript
export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'enum' | 'json';
```

### `FieldMeta`
Describes the presentation, validation, and interaction behavior of an individual entity field.

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | `string` | Yes | Field property identifier matching schema |
| `label` | `string` | Yes | Display label for UI headers and forms |
| `type` | `FieldType` | Yes | Data type determining renderer component |
| `sortable` | `boolean` | No | Enables column sorting in data table (default: false) |
| `filterable` | `boolean` | No | Enables column filtering in data table (default: false) |
| `creatable` | `boolean` | No | Shows field in entity creation form (default: true) |
| `editable` | `boolean` | No | Shows field in entity update form (default: true) |
| `required` | `boolean` | No | Enforces required input in UI (default: false) |
| `options` | `Array<{ label: string, value: any }>` | No | Selectable options for enum types |

### `EntityMeta`
Top-level metadata schema describing a managed entity for dynamic CRUD rendering.

| Field | Type | Required | Description |
|---|---|---|---|
| `route` | `string` | Yes | URL route slug (e.g. `users`, `profiles`) |
| `modelName` | `string` | Yes | Backend Prisma model name (e.g. `User`) |
| `title` | `string` | Yes | User-facing entity title (e.g. `Gestão de Usuários`) |
| `primaryKey` | `string` | Yes | Primary key property name (default: `id`) |
| `permissionPrefix` | `string` | Yes | RBAC permission scope (e.g. `admin:users`) |
| `fields` | `FieldMeta[]` | Yes | Ordered array of field definitions |

---

## 3. Workspace Topological Structure

```text
enterprise-monorepo/
├── pnpm-workspace.yaml
├── turbo.json
├── package.json (root)
├── apps/
│   ├── api/                     (@apps/api)
│   │   ├── prisma/
│   │   ├── src/
│   │   └── package.json
│   └── web/                     (@apps/web)
│       ├── src/
│       │   ├── app/
│       │   ├── components/
│       │   └── store/
│       └── package.json
└── packages/
    └── contracts/               (@shared/contracts)
        ├── src/
        │   ├── common/
        │   ├── metadata/
        │   └── entities/
        ├── package.json
        └── tsconfig.json
```
