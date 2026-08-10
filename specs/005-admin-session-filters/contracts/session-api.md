# API Contracts: Admin Session Filters & State Management

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/005-admin-session-filters/spec.md)
**Base Path**: `/api/v1/admin`

## Endpoints

| Method | Endpoint | Description | Permission |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/:resource?session=XYZ` | Query listing using stored Redis session filters | `:resource:list` |
| `POST` | `/api/v1/admin/:resource/session` | Save/Update session filter state via JSON body | `:resource:list` |
| `GET` | `/api/v1/admin/:resource/session?session=XYZ` | Retrieve stored JSON session state from Redis | `:resource:list` |
| `DELETE` | `/api/v1/admin/:resource/session?session=XYZ` | Clear/delete stored session state from Redis | `:resource:list` |

---

## 1. Save Session State: `POST /api/v1/admin/:resource/session`

### Request Body
```json
{
  "session": "7f8d9afd8as908f90d0a",
  "page": 1,
  "limit": 10,
  "sortBy": "nome",
  "sortOrder": "asc",
  "search": "admin",
  "filter": {
    "inativo": false
  }
}
```

### Success Response (200 OK)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Filtros da sessão salvos com sucesso",
  "data": {
    "resource": "usuarios",
    "sessionId": "7f8d9afd8as908f90d0a",
    "page": 1,
    "limit": 10,
    "sortBy": "nome",
    "sortOrder": "asc",
    "search": "admin",
    "filter": {
      "inativo": false
    },
    "updatedAt": "2026-08-10T10:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-08-10T10:00:00.000Z"
  }
}
```

---

## 2. Get Stored Session State: `GET /api/v1/admin/:resource/session?session=7f8d9afd8as908f90d0a`

### Success Response (200 OK)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Estado da sessão obtido com sucesso",
  "data": {
    "resource": "usuarios",
    "sessionId": "7f8d9afd8as908f90d0a",
    "page": 1,
    "limit": 10,
    "sortBy": "nome",
    "sortOrder": "asc",
    "search": "admin",
    "filter": {
      "inativo": false
    },
    "updatedAt": "2026-08-10T10:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-08-10T10:05:00.000Z"
  }
}
```

---

## 3. Delete Session State: `DELETE /api/v1/admin/:resource/session?session=7f8d9afd8as908f90d0a`

### Success Response (200 OK)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Sessão de filtros removida com sucesso",
  "data": {
    "sessionId": "7f8d9afd8as908f90d0a",
    "cleared": true
  },
  "meta": {
    "timestamp": "2026-08-10T10:10:00.000Z"
  }
}
```
