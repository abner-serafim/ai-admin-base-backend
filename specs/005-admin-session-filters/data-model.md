# Data Model & Schema Specifications: Admin Session Filters

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/005-admin-session-filters/spec.md)
**Date**: 2026-08-10

## 1. Redis Key & State Object Model

### Redis Key Namespace
`admin:session:{resource}:{sessionId}`

### Example Key
`admin:session:usuarios:7f8d9afd8as908f90d0a`

### Stored JSON Payload Structure (`AdminSessionState`)

```typescript
export interface AdminSessionState {
  resource: string;
  sessionId: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  filter?: Record<string, any>;
  updatedAt: string;
}
```

### Example Stored Value in Redis
```json
{
  "resource": "usuarios",
  "sessionId": "7f8d9afd8as908f90d0a",
  "page": 1,
  "limit": 10,
  "sortBy": "nome",
  "sortOrder": "asc",
  "search": "admin",
  "filter": {
    "inativo": false,
    "email": "admin@admin.com"
  },
  "updatedAt": "2026-08-10T10:00:00.000Z"
}
```

---

## 2. API DTO Schemas (Zod)

### `SaveSessionDto`
```typescript
const SaveSessionDto = z.object({
  session: z.string().min(1, 'session is required'),
  page: z.number().min(1).optional(),
  limit: z.number().min(1).max(100).optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  search: z.string().optional(),
  filter: z.record(z.any()).optional(),
});
```
