# API Contracts: Metadata-Driven Admin Engine

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/003-metadata-admin-engine/spec.md)
**Base Path**: `/api/v1/admin`

## Endpoints Summary

| Method | Endpoint | Description | Permission |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/:resource/schema` | Metadata Schema Discovery | `:resource:view` |
| `GET` | `/api/v1/admin/:resource` | Paginated List (Filter, Sort, Search) | `:resource:list` |
| `GET` | `/api/v1/admin/:resource/:id` | View Record by ID | `:resource:view` |
| `POST` | `/api/v1/admin/:resource` | Create Record | `:resource:create` |
| `PATCH` | `/api/v1/admin/:resource/:id` | Update Record (Partial) | `:resource:update` |
| `DELETE` | `/api/v1/admin/:resource/:id` | Delete Record (Soft/Hard) | `:resource:delete` |

---

## 1. Schema Discovery: `GET /api/v1/admin/:resource/schema`

### Request Headers
`Authorization: Bearer <JWT>`

### Success Response (200 OK)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Metadados da entidade obtidos com sucesso",
  "data": {
    "resource": "produtos",
    "title": "Gestão de Produtos",
    "deleteMode": "soft",
    "fields": [
      {
        "name": "id",
        "label": "Código",
        "type": "number",
        "primaryKey": true,
        "readOnly": true,
        "sortable": true,
        "filterable": true
      },
      {
        "name": "nome",
        "label": "Nome do Produto",
        "type": "string",
        "required": true,
        "sortable": true,
        "filterable": true,
        "searchable": true
      }
    ]
  },
  "meta": {
    "timestamp": "2026-08-10T10:00:00.000Z"
  }
}
```

---

## 2. List Records: `GET /api/v1/admin/:resource`

### Query Parameters
- `page=1`
- `limit=10`
- `sortBy=nome`
- `sortOrder=asc`
- `search=gamer`
- `filter[status]=ATIVO`

### Success Response (200 OK)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Consulta realizada com sucesso",
  "data": [
    {
      "id": 1,
      "nome": "Cadeira Gamer",
      "status": "ATIVO"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "sortBy": "nome",
    "sortOrder": "asc",
    "timestamp": "2026-08-10T10:00:00.000Z"
  }
}
```

---

## 3. Create Record: `POST /api/v1/admin/:resource`

### Input Payload
```json
{
  "nome": "Teclado Mecânico",
  "preco": 250.00
}
```

### Success Response (201 Created)
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Registro criado com sucesso",
  "data": {
    "id": 2,
    "nome": "Teclado Mecânico",
    "preco": 250.00,
    "criadoEm": "2026-08-10T10:05:00.000Z"
  },
  "meta": {
    "timestamp": "2026-08-10T10:05:00.000Z"
  }
}
```

### Validation Error Response (400 Bad Request - RFC 7807)
```json
{
  "success": false,
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Dados de entrada inválidos para a entidade 'produtos'",
  "details": [
    {
      "field": "preco",
      "issue": "Expected number, received string"
    }
  ],
  "path": "/api/v1/admin/produtos",
  "timestamp": "2026-08-10T10:05:00.000Z"
}
```

---

## 4. Delete Record: `DELETE /api/v1/admin/:resource/:id`

### Success Response (200 OK)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Registro excluído com sucesso",
  "data": {
    "id": 2,
    "deleted": true,
    "mode": "soft"
  },
  "meta": {
    "timestamp": "2026-08-10T10:10:00.000Z"
  }
}
```
