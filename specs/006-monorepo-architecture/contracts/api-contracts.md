# Interface Contracts: Shared Contracts Package & REST API

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/006-monorepo-architecture/spec.md)

## 1. Package `@shared/contracts` API Surface

```typescript
// packages/contracts/src/index.ts
export * from './common/envelope';
export * from './common/rfc7807';
export * from './common/pagination';
export * from './metadata/admin';
export * from './entities/user';
export * from './entities/profile';
```

### TypeScript Exports
- `ApiSuccessResponse<T>`
- `ApiErrorResponse`
- `PaginationQuery` / `PaginationMeta`
- `FieldType`, `FieldMeta`, `EntityMeta`
- `UserSchema`, `CreateUserSchema`, `UpdateUserSchema`, `UserDTO`
- `ProfileSchema`, `CreateProfileSchema`, `UpdateProfileSchema`, `ProfileDTO`

---

## 2. Dynamic Admin API Endpoints (`apps/api`)

### `GET /api/v1/admin/:entity/meta`
Returns the `EntityMeta` descriptor for dynamic UI configuration.

**Response**:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Metadata retrieved successfully",
  "data": {
    "route": "users",
    "modelName": "User",
    "title": "Gestão de Usuários",
    "primaryKey": "id",
    "permissionPrefix": "admin:users",
    "fields": [
      { "name": "id", "label": "ID", "type": "string", "sortable": true, "filterable": false, "creatable": false, "editable": false },
      { "name": "name", "label": "Nome Completo", "type": "string", "sortable": true, "filterable": true, "creatable": true, "editable": true, "required": true },
      { "name": "email", "label": "E-mail", "type": "string", "sortable": true, "filterable": true, "creatable": true, "editable": true, "required": true },
      { "name": "role", "label": "Perfil de Acesso", "type": "enum", "sortable": true, "filterable": true, "creatable": true, "editable": true, "options": [{ "label": "Admin", "value": "ADMIN" }, { "label": "User", "value": "USER" }] }
    ]
  }
}
```

### `GET /api/v1/admin/:entity`
Returns paginated list of records with dynamic filtering and sorting.

**Query Parameters**:
- `page` (number, default: 1)
- `limit` (number, default: 10)
- `sortBy` (string)
- `sortOrder` (`asc` | `desc`)
- `filter[fieldName]` (string / value)

---

## 3. BFF Proxy Route (`apps/web`)

### `ALL /api/proxy/[...path]`
Intercepts all API requests from the browser, extracts JWT from secure `httpOnly` cookies, forwards the request to `http://api:3000/api/v1/[...path]`, and relays the response back to the browser.
