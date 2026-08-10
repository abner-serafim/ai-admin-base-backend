# Data Model & Schema Specifications: Metadata-Driven Admin Engine

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/003-metadata-admin-engine/spec.md)
**Date**: 2026-08-10

## 1. Domain Entities & Interfaces

```mermaid
classDiagram
    class AdminEntityDefinition {
        +string resource
        +string modelName
        +string title
        +string permissionPrefix
        +string deleteMode
        +AdminFieldMetadata[] fields
    }

    class AdminFieldMetadata {
        +string name
        +string label
        +AdminFieldType type
        +boolean primaryKey
        +boolean required
        +boolean sortable
        +boolean filterable
        +FilterOperator filterOperator
        +boolean searchable
        +boolean hiddenInList
        +boolean hiddenInForm
        +boolean readOnly
        +EnumOption[] enumOptions
    }

    class AdminQueryParams {
        +number page
        +number limit
        +string sortBy
        +string sortOrder
        +string search
        +Record~string, string~ filter
    }

    AdminEntityDefinition "1" *-- "many" AdminFieldMetadata
```

---

## 2. Field Types & Validation Mapping

| Field Type | TS Primitive | Default Zod Validation | Default Filter Operator | UI Control |
| :--- | :--- | :--- | :--- | :--- |
| `string` | `string` | `z.string().trim()` | `contains` | Text Input |
| `number` | `number` | `z.number()` or `z.coerce.number()` | `equals` | Number Input |
| `boolean` | `boolean` | `z.boolean()` or `z.coerce.boolean()` | `equals` | Switch / Toggle |
| `date` | `Date` | `z.coerce.date()` | `gte` / `lte` | Date Picker |
| `enum` | `string` | `z.enum([...values])` | `equals` | Dropdown Select |
| `select` | `string` / `number` | `z.union([z.string(), z.number()])` | `equals` | Async Select |
| `json` | `Record<string, any>` | `z.record(z.any())` | N/A | Code/JSON Editor |
| `upload` | `string` (URL) | `z.string().url()` | N/A | File Upload |

---

## 3. Query Options & Pagination Model

### `AdminQueryParams`
- `page`: `z.coerce.number().min(1).default(1)`
- `limit`: `z.coerce.number().min(1).max(100).default(10)`
- `sortBy`: `z.string().optional()` (Must exist in fields with `sortable: true`)
- `sortOrder`: `z.enum(['asc', 'desc']).default('desc')`
- `search`: `z.string().optional()` (Searches across all fields with `searchable: true`)
- `filter`: `z.record(z.string()).optional()` (Where key matches field with `filterable: true`)

---

## 4. Response Envelopes & Meta Structure

### List Response Meta
```json
{
  "page": 1,
  "limit": 10,
  "total": 150,
  "totalPages": 15,
  "sortBy": "criadoEm",
  "sortOrder": "desc",
  "timestamp": "2026-08-10T10:00:00.000Z"
}
```

### Mutation Success Meta
```json
{
  "timestamp": "2026-08-10T10:00:00.000Z"
}
```
