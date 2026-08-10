# API Contracts: Auth & Session Management

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/004-user-auth-admin-sync/spec.md)
**Base Path**: `/api/v1/auth`

## Endpoints

### 1. Login: `POST /api/v1/auth/login`

#### Request Body
```json
{
  "login": "admin",
  "senha": "admin"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Login realizado com sucesso",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1Ni...",
    "refreshToken": "d9f8e7d6c5b4a3...",
    "usuario": {
      "id": 1,
      "nome": "Admin",
      "email": "admin@admin.com"
    }
  },
  "meta": {
    "timestamp": "2026-08-10T10:00:00.000Z"
  }
}
```

---

### 2. Refresh Token: `POST /api/v1/auth/refresh_token`

#### Request Body
```json
{
  "refreshToken": "d9f8e7d6c5b4a3..."
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Token renovado com sucesso",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1Ni...",
    "refreshToken": "e1f2g3h4i5j6..."
  },
  "meta": {
    "timestamp": "2026-08-10T10:15:00.000Z"
  }
}
```

---

### 3. Logout: `POST /api/v1/auth/logout`

#### Request Headers
`Authorization: Bearer <JWT>`

#### Success Response (200 OK)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Logout realizado com sucesso",
  "data": {
    "loggedOut": true
  },
  "meta": {
    "timestamp": "2026-08-10T10:30:00.000Z"
  }
}
```
